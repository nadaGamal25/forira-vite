import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Input from "../../components/Input";
import InputFile from "../../components/InputFile";
import InputSelect from "../../components/InputSelect";
import Modal from "../../components/Modal";
import PageHeader from "../../components/PageHeader";
import Table from "../../components/Table";
import { queryClient } from "../../lib/QueryClient";
import { usePositions } from "../../services/positionsServices";
import {
    useBlockUser,
    useClients,
    useConfirmUser,
    useDeleteClient,
    useHighlightUser,
    useSendNotification,
    useUpdateClient,
    useValidUser,
} from "../../services/userServices";
import { clientSchema, notificationSchema } from "../../validationSchema/clientsSchema";

export default function Clients() {
  // Pagination & Filter State
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filters, setFilters] = useState({});

  // Modal States
  const [showActionModal, setShowActionModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);

  // React Query hooks
  const { data: clientsData = {}, isLoading: isLoadingClients } = useClients(
    currentPage,
    limit,
    filters
  );
  const { data: positionsData = [] } = usePositions();

  // Mutations
  const { mutate: updateClient, isPending: isUpdating } = useUpdateClient();
  const { mutate: deleteClient, isPending: isDeleting } = useDeleteClient();
  const { mutate: confirmUser, isPending: isConfirming } = useConfirmUser();
  const { mutate: validUser, isPending: isValiding } = useValidUser();
  const { mutate: blockUser, isPending: isBlocking } = useBlockUser();
  const { mutate: highlightUser, isPending: isHighlighting } = useHighlightUser();
  const { mutate: sendNotification, isPending: isSendingNotif } = useSendNotification();

  // Forms
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
    watch: watchEdit,
  } = useForm({
    resolver: zodResolver(clientSchema),
  });

  const {
    register: registerNotif,
    handleSubmit: handleNotifSubmit,
    reset: resetNotif,
    formState: { errors: notifErrors },
  } = useForm({
    resolver: zodResolver(notificationSchema),
  });

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
    setCurrentPage(1);
  };

  // Handle edit client
  const handleEditClient = (client) => {
    setSelectedClient(client);
    resetEdit({
      name: client.name || "",
      email: client.email || "",
      phone: client.phone || "",
      age: client.age || "",
      address: client.address || "",
      position: client.position?._id || "",
      village: client.village?._id || "",
      description: client.description || "",
      dateOfBirth: client.dateOfBirth || "",
      urlLocation: client.urlLocation || "",
    });
    setShowEditModal(true);
  };

  // Submit edit form
  const onEditSubmit = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key]) {
        formData.append(key, data[key]);
      }
    });

    // Handle file uploads if any
    const profileImgInput = document.querySelector('input[name="profileImg"]');
    if (profileImgInput?.files) {
      Array.from(profileImgInput.files).forEach((file) => {
        formData.append("profileImg", file);
      });
    }

    updateClient(
      { userId: selectedClient._id, formData },
      {
        onSuccess: () => {
          toast.success("تم تحديث بيانات المستخدم بنجاح");
          setShowEditModal(false);
          resetEdit();
          setSelectedClient(null);
          queryClient.invalidateQueries({ queryKey: ["clients"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء التحديث";
          toast.error(errorMsg);
        },
      }
    );
  };

  // Handle delete client
  const handleDeleteClient = (clientId) => {
    if (window.confirm("هل أنت متأكد من رغبتك في حذف هذا المستخدم؟")) {
      deleteClient(clientId, {
        onSuccess: () => {
          toast.success("تم حذف المستخدم بنجاح");
          queryClient.invalidateQueries({ queryKey: ["clients"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء الحذف";
          toast.error(errorMsg);
        },
      });
    }
  };

  // Handle client actions (confirm, block, etc.)
  const handleClientAction = (action, clientId, value) => {
    const mutations = {
      confirm: () =>
        confirmUser(
          { userId: clientId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم توثيق الحساب" : "تم إلغاء التوثيق");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["clients"] });
            },
            onError: (error) => {
              toast.error(error.msg || "حدث خطأ");
            },
          }
        ),
      valid: () =>
        validUser(
          { userId: clientId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم تفعيل الحساب" : "تم تعطيل الحساب");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["clients"] });
            },
            onError: (error) => {
              toast.error(error.msg || "حدث خطأ");
            },
          }
        ),
      block: () =>
        blockUser(
          { userId: clientId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم حظر المستخدم" : "تم إلغاء الحظر");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["clients"] });
            },
            onError: (error) => {
              toast.error(error.msg || "حدث خطأ");
            },
          }
        ),
      highlight: () =>
        highlightUser(
          { userId: clientId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم تمييز الحساب" : "تم إلغاء التمييز");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["clients"] });
            },
            onError: (error) => {
              toast.error(error.msg || "حدث خطأ");
            },
          }
        ),
    };

    mutations[action]?.();
  };

  // Submit notification form
  const onNotificationSubmit = (data) => {
    sendNotification(
      { userId: selectedClientId, ...data },
      {
        onSuccess: () => {
          toast.success("تم إرسال الإشعار بنجاح");
          setShowNotificationModal(false);
          resetNotif();
          setSelectedClientId(null);
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء الإرسال";
          toast.error(errorMsg);
        },
      }
    );
  };

  // Prepare table columns
  const columns = [
    { key: "index", header: "#" },
    { key: "profileImg", header: "الصورة" },
    { key: "name", header: "الاسم" },
    { key: "age", header: "العمر" },
    { key: "phone", header: "الهاتف" },
    { key: "position", header: "المنطقة" },
    { key: "address", header: "العنوان" },
    { key: "isValid", header: "الاشتراك" },
    { key: "isBlocked", header: "الحظر" },
    { key: "isHighlighted", header: "التمييز" },
    { key: "actions", header: "الإجراءات" },
  ];

  return (
    <div>
      <PageHeader title="إدارة المستخدمين" />

      {/* Filters Section */}
      <div className="gray-box mb-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InputSelect
            label=""
            placeholder="المنطقة"
            icon={<i className="fa-solid fa-map-pin"></i>}
            options={positionsData.map((p) => ({
              value: p._id,
              label: p.name,
            }))}
            onChange={(e) => handleFilterChange("position", e.target.value)}
          />

          <Input
            label=""
            type="text"
            placeholder="أدخل الاسم"
            icon={<i className="fa-solid fa-user"></i>}
            onChange={(e) => handleFilterChange("name", e.target.value)}
          />

          <Input
            label=""
            type="text"
            placeholder="أدخل الهاتف"
            icon={<i className="fa-solid fa-phone"></i>}
            onChange={(e) => handleFilterChange("phone", e.target.value)}
          />

          <Input
            label=""
            type="number"
            placeholder="أدخل العمر"
            icon={<i className="fa-solid fa-birthday-cake"></i>}
            onChange={(e) => handleFilterChange("age", e.target.value)}
          />
        </div>

        <div className="flex gap-2 mt-4">
          <button
            onClick={() => {
              setFilters({});
              setCurrentPage(1);
            }}
            className="btn btn-outline-secondary"
          >
            <i className="fa-solid fa-redo"></i> إعادة تعيين
          </button>
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="form-select"
            style={{ maxWidth: "120px" }}
          >
            <option value="5">5</option>
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>

      {/* Clients Table Section */}
      <div className="my-8">
        {isLoadingClients ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={clientsData.users || []}
              noDataMessage="لا توجد مستخدمون"
              pagination={{
                totalPages: clientsData.totalPages || 1,
                currentPage: currentPage,
                onPageChange: setCurrentPage,
              }}
            >
              {clientsData.users &&
                clientsData.users.map((client, index) => (
                  <tr key={client._id} className={client.isBlocked ? "bg-red-100" : ""}>
                    <td>{(currentPage - 1) * limit + index + 1}</td>
                    <td>
                      {client.profileImg ? (
                        <img
                          src={client.profileImg}
                          alt={client.name}
                          style={{
                            width: "40px",
                            height: "40px",
                            borderRadius: "4px",
                          }}
                        />
                      ) : (
                        "-"
                      )}
                    </td>
                    <td>{client.name || "-"}</td>
                    <td>{client.age || "-"}</td>
                    <td>{client.phone || "-"}</td>
                    <td>{client.position?.name || "-"}</td>
                    <td>{client.address || "-"}</td>
                    <td>
                      <span className={client.isValid ? "badge bg-success" : "badge bg-danger"}>
                        {client.isValid ? "موثق" : "غير موثق"}
                      </span>
                    </td>
                    <td>
                      <span className={client.isBlocked ? "badge bg-danger" : "badge bg-success"}>
                        {client.isBlocked ? "محظور" : "نشط"}
                      </span>
                    </td>
                    <td>
                      <span className={client.isHighlighted ? "badge bg-warning" : "badge bg-secondary"}>
                        {client.isHighlighted ? "مميز" : "عادي"}
                      </span>
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEditClient(client)}
                          className="btn btn-sm btn-primary"
                          title="تعديل"
                        >
                          <i className="fa-solid fa-pen text-blue-500"></i>
                        </button>
                        <button
                          onClick={() => handleDeleteClient(client._id)}
                          disabled={isDeleting}
                          className=""
                          title="حذف"
                        >
                          <i className="fa-solid fa-trash text-red-600"></i>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedClientId(client._id);
                            setShowActionModal(true);
                          }}
                          className="btn btn-sm btn-warning"
                          title="إجراءات"
                        >
                          <i className="fa-solid fa-cog text-gray-500"></i>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedClientId(client._id);
                            setShowNotificationModal(true);
                          }}
                          className="btn btn-sm btn-info"
                          title="إرسال إشعار"
                        >
                          <i className="fa-solid fa-bell text-green-600"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </Table>
          </>
        )}
      </div>

      {/* Edit Modal */}
      <Modal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
          setSelectedClient(null);
          resetEdit();
        }}
        title="تعديل بيانات المستخدم"
        width="max-w-2xl"
      >
        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
          <Input
            label="الاسم"
            type="text"
            placeholder="أدخل الاسم"
            icon={<i className="fa-solid fa-user"></i>}
            error={editErrors.name?.message}
            {...registerEdit("name")}
          />

          <Input
            label="البريد الإلكتروني"
            type="email"
            placeholder="أدخل البريد الإلكتروني"
            icon={<i className="fa-solid fa-envelope"></i>}
            error={editErrors.email?.message}
            {...registerEdit("email")}
          />

          <Input
            label="رقم الهاتف"
            type="text"
            placeholder="أدخل رقم الهاتف"
            icon={<i className="fa-solid fa-phone"></i>}
            error={editErrors.phone?.message}
            {...registerEdit("phone")}
          />

          <Input
            label="العنوان"
            type="text"
            placeholder="أدخل العنوان"
            icon={<i className="fa-solid fa-map-pin"></i>}
            error={editErrors.address?.message}
            {...registerEdit("address")}
          />

          <InputSelect
            label="المنطقة"
            icon={<i className="fa-solid fa-map"></i>}
            error={editErrors.position?.message}
            options={positionsData.map((p) => ({
              value: p._id,
              label: p.name,
            }))}
            {...registerEdit("position")}
          />

   

          <Input
            label="الوصف"
            type="text"
            placeholder="أدخل الوصف"
            icon={<i className="fa-solid fa-file-alt"></i>}
            error={editErrors.description?.message}
            {...registerEdit("description")}
          />

          <Input
            label="تاريخ الميلاد"
            type="date"
            error={editErrors.dateOfBirth?.message}
            {...registerEdit("dateOfBirth")}
          />

          <Input
            label="رابط الموقع"
            type="url"
            placeholder="أدخل رابط الموقع"
            icon={<i className="fa-solid fa-link"></i>}
            error={editErrors.urlLocation?.message}
            {...registerEdit("urlLocation")}
          />

          <InputFile
            label="صورة البروفايل"
            name="profileImg"
            accept="image/*"
            multiple={true}
          />

          <div className="flex gap-2 justify-end">
          
            <button type="submit" disabled={isUpdating} className="btn-basic">
              {isUpdating ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                "حفظ التغييرات"
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Actions Modal */}
      <Modal
        isOpen={showActionModal}
        onClose={() => setShowActionModal(false)}
        title="إجراءات المستخدم"
        width="max-w-md"
      >
        <div className="space-y-2">
          <button
            onClick={() => handleClientAction("confirm", selectedClientId, true)}
            disabled={isConfirming}
            className="btn btn-success w-full"
          >
            توثيق الحساب
          </button>
          <button
            onClick={() => handleClientAction("valid", selectedClientId, true)}
            disabled={isValiding}
            className="btn btn-success w-full"
          >
            تفعيل الحساب
          </button>
          <button
            onClick={() => handleClientAction("block", selectedClientId, false)}
            disabled={isBlocking}
            className="btn btn-success w-full"
          >
            إلغاء الحظر
          </button>
          <button
            onClick={() => handleClientAction("highlight", selectedClientId, true)}
            disabled={isHighlighting}
            className="btn btn-success w-full"
          >
            تمييز الحساب
          </button>
          <hr />
          <button
            onClick={() => handleClientAction("confirm", selectedClientId, false)}
            disabled={isConfirming}
            className="btn btn-danger w-full"
          >
            إلغاء التوثيق
          </button>
          <button
            onClick={() => handleClientAction("valid", selectedClientId, false)}
            disabled={isValiding}
            className="btn btn-danger w-full"
          >
            تعطيل الحساب
          </button>
          <button
            onClick={() => handleClientAction("block", selectedClientId, true)}
            disabled={isBlocking}
            className="btn btn-danger w-full"
          >
            حظر المستخدم
          </button>
          <button
            onClick={() => handleClientAction("highlight", selectedClientId, false)}
            disabled={isHighlighting}
            className="btn btn-danger w-full"
          >
            إلغاء التمييز
          </button>
        </div>
      </Modal>

      {/* Notification Modal */}
      <Modal
        isOpen={showNotificationModal}
        onClose={() => {
          setShowNotificationModal(false);
          resetNotif();
          setSelectedClientId(null);
        }}
        title="إرسال إشعار"
        width="max-w-md"
      >
        <form onSubmit={handleNotifSubmit(onNotificationSubmit)} className="space-y-4">
          <Input
            label="العنوان"
            type="text"
            placeholder="أدخل عنوان الإشعار"
            icon={<i className="fa-solid fa-heading"></i>}
            error={notifErrors.title?.message}
            {...registerNotif("title")}
          />

          <Input
            label="الرسالة"
            type="text"
            placeholder="أدخل نص الرسالة"
            icon={<i className="fa-solid fa-message"></i>}
            error={notifErrors.body?.message}
            {...registerNotif("body")}
          />

          <div className="flex gap-2 justify-end">
          
            <button type="submit" disabled={isSendingNotif} className="btn-basic">
              {isSendingNotif ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                "إرسال الإشعار"
              )}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
