import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import { useQueryClient } from "@tanstack/react-query";
import Input from "../../components/Input";
import InputFile from "../../components/InputFile";
import InputSelect from "../../components/InputSelect";
import Modal from "../../components/Modal";
import Table from "../../components/Table";
import PageHeader from "../../components/PageHeader";
import FileUploadWithPreview from "../../components/FileUploadWithPreview";
import {
  useBlockDriver,
  useConfirmDriver,
  useDeleteDriver,
  useDrivers,
  useSendDriverNotification,
  useUpdateDriver,
  useValidDriver,
  useHighlightDriver,
  useDriverOffers,
  useDriverReviews,
} from "../../services/driversServices";
import { useCategories } from "../../services/categoriesServices";
import { usePositions } from "../../services/positionsServices";
import { useVillages } from "../../services/villagesServices";
import { driverUpdateSchema, driverNotificationSchema } from "../../validationSchema/driversSchema";
import { Link } from "react-router-dom";
import { handleFileUploads } from "../../utils/fileUploadHandler";

export default function Drivers() {
  const queryClient = useQueryClient();

  // Pagination & Filter State
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filters, setFilters] = useState({});

  // Modal States
  const [showActionModal, setShowActionModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showOffersModal, setShowOffersModal] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [selectedDriverId, setSelectedDriverId] = useState(null);
  const [selectedDriver, setSelectedDriver] = useState(null);
  const [offersData, setOffersData] = useState([]);
  const [reviewsData, setReviewsData] = useState([]);

  // React Query hooks
  const { data: driversData = {}, isLoading: isLoadingDrivers } = useDrivers(
    currentPage,
    limit,
    filters
  );
  const { data: categoriesData = [] } = useCategories();
  const { data: positionsData = [] } = usePositions();
  const { data: villagesData = [] } = useVillages();

  // Mutations
  const { mutate: updateDriver, isPending: isUpdating } = useUpdateDriver();
  const { mutate: deleteDriver, isPending: isDeleting } = useDeleteDriver();
  const { mutate: confirmDriver, isPending: isConfirming } = useConfirmDriver();
  const { mutate: validDriver, isPending: isValidating } = useValidDriver();
  const { mutate: blockDriver, isPending: isBlocking } = useBlockDriver();
  const { mutate: highlightDriver, isPending: isHighlighting } = useHighlightDriver();
  const { mutate: sendNotification, isPending: isSendingNotif } = useSendDriverNotification();
  const { mutate: getOffers, isPending: isLoadingOffers } = useDriverOffers();
  const { mutate: getReviews, isPending: isLoadingReviews } = useDriverReviews();

  // Forms
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm({
    resolver: zodResolver(driverUpdateSchema),
  });

  const {
    register: registerNotif,
    handleSubmit: handleNotifSubmit,
    reset: resetNotif,
    formState: { errors: notifErrors },
  } = useForm({
    resolver: zodResolver(driverNotificationSchema),
  });

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
    setCurrentPage(1);
  };

  // Handle edit driver
  const handleEditDriver = (driver) => {
    setSelectedDriver(driver);
    resetEdit({
      name: driver.name || "",
      email: driver.email || "",
      phone: driver.phone || "",
      password: "",
      address: driver.address || "",
      position: driver.position?._id || "",
      categoryId: driver.categoryId?._id || "",
      description: driver.description || "",
      dateOfBirth: driver.dateOfBirth || "",
      urlLocation: driver.urlLocation || "",
      positionLocation: driver.positionLocation || "",
      vehicleNumber: driver.vehicleNumber || "",
      vehicleColor: driver.vehicleColor || "",
      vehicleType: driver.vehicleType || "",
      online: driver.online ? "true" : "false",
    });
    setShowEditModal(true);
  };

  // Submit edit form
  const onEditSubmit = async (data) => {
    let formData = new FormData();
    Object.keys(data).forEach((key) => {
      if (data[key]) {
        formData.append(key, data[key]);
      }
    });

    // Handle all file uploads with old/new/remove logic
    formData = await handleFileUploads(formData, selectedDriver);

    updateDriver(
      { driverId: selectedDriver._id, formData },
      {
        onSuccess: () => {
          toast.success("تم تحديث بيانات السائق بنجاح");
          setShowEditModal(false);
          resetEdit();
          setSelectedDriver(null);
          queryClient.invalidateQueries({ queryKey: ["drivers"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء التحديث";
          toast.error(errorMsg);
        },
      }
    );
  };

  // Handle delete driver
  const handleDeleteDriver = (driverId) => {
    if (window.confirm("هل أنت متأكد من رغبتك في حذف هذا السائق؟")) {
      deleteDriver(driverId, {
        onSuccess: () => {
          toast.success("تم حذف السائق بنجاح");
          queryClient.invalidateQueries({ queryKey: ["drivers"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء الحذف";
          toast.error(errorMsg);
        },
      });
    }
  };

  // Handle driver actions (confirm, block, etc.)
  const handleDriverAction = (action, driverId, value) => {
    const mutations = {
      confirm: () =>
        confirmDriver(
          { driverId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم توثيق الحساب" : "تم إلغاء التوثيق");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["drivers"] });
            },
            onError: (error) => {
              toast.error(error.msg || "حدث خطأ");
            },
          }
        ),
      valid: () =>
        validDriver(
          { driverId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم تفعيل الحساب" : "تم تعطيل الحساب");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["drivers"] });
            },
            onError: (error) => {
              toast.error(error.msg || "حدث خطأ");
            },
          }
        ),
      block: () =>
        blockDriver(
          { driverId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم حظر السائق" : "تم إلغاء الحظر");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["drivers"] });
            },
            onError: (error) => {
              toast.error(error.msg || "حدث خطأ");
            },
          }
        ),
      highlight: () =>
        highlightDriver(
          { driverId, value },
          {
            onSuccess: () => {
              toast.success(value ? "تم تمييز الحساب" : "تم إلغاء التمييز");
              setShowActionModal(false);
              queryClient.invalidateQueries({ queryKey: ["drivers"] });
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
      { driverId: selectedDriverId, ...data },
      {
        onSuccess: () => {
          toast.success("تم إرسال الإشعار بنجاح");
          setShowNotificationModal(false);
          resetNotif();
          setSelectedDriverId(null);
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء الإرسال";
          toast.error(errorMsg);
        },
      }
    );
  };

  // Handle open offers modal
  const handleOpenOffers = (driverId) => {
    setSelectedDriverId(driverId);
    getOffers(driverId, {
      onSuccess: (data) => {
        setOffersData(data.offers || []);
        setShowOffersModal(true);
      },
      onError: (error) => {
        toast.error(error.msg || "حدث خطأ أثناء جلب العروض");
      },
    });
  };

  // Handle open reviews modal
  const handleOpenReviews = (driverId) => {
    setSelectedDriverId(driverId);
    getReviews(driverId, {
      onSuccess: (data) => {
        setReviewsData(data.reviews || []);
        setShowReviewsModal(true);
      },
      onError: (error) => {
        toast.error(error.msg || "حدث خطأ أثناء جلب التقييمات");
      },
    });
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
    { key: "actions", header: "الإجراءات" },
  ];

  return (
    <div>
      <PageHeader title="إدارة السائقين" />

      {/* Filters Section */}
      <div className="gray-box mb-4 p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <InputSelect
            label=""
            placeholder="اختر الفئة"
            icon={<i className="fa-solid fa-list"></i>}
            options={categoriesData.map((c) => ({
              value: c._id,
              label: c.name,
            }))}
            onChange={(e) => handleFilterChange("category", e.target.value)}
          />

          <InputSelect
            label=""
            placeholder="اختر المنطقة"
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
            placeholder="الحد الأدنى للعمر"
            icon={<i className="fa-solid fa-birthday-cake"></i>}
            onChange={(e) => handleFilterChange("minAge", e.target.value)}
          />

          <Input
            label=""
            type="number"
            placeholder="الحد الأقصى للعمر"
            icon={<i className="fa-solid fa-birthday-cake"></i>}
            onChange={(e) => handleFilterChange("maxAge", e.target.value)}
          />

          <Input
            label=""
            type="number"
            placeholder="التقييم"
            icon={<i className="fa-solid fa-star"></i>}
            onChange={(e) => handleFilterChange("rateAvg", e.target.value)}
          />

          <InputSelect
            label=""
            placeholder="الحالة"
            icon={<i className="fa-solid fa-power-off"></i>}
            options={[
              { value: "", label: "الكل" },
              { value: "true", label: "متاح" },
              { value: "false", label: "غير متاح" },
            ]}
            onChange={(e) => handleFilterChange("online", e.target.value)}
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

      {/* Drivers Table Section */}
      <div className="my-8 p-4">
        {isLoadingDrivers ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={driversData.users || []}
              noDataMessage="لا يوجد سائقون"
              pagination={{
                totalPages: driversData.totalPages || 1,
                currentPage: currentPage,
                onPageChange: setCurrentPage,
              }}
            >
              {driversData.users &&
                driversData.users.map((driver, index) => (
                  <tr
                    key={driver._id}
                    className={driver.isBlocked ? "bg-red-100" : ""}
                  >
                    <td className="px-4 py-2">
                      {(currentPage - 1) * limit + index + 1}
                    </td>
                    <td className="px-4 py-2">
                      {driver.profileImg ? (
                        <img
                          src={driver.profileImg}
                          alt={driver.name}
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
                    <td className="px-4 py-2">{driver.name || "-"}</td>
                    <td className="px-4 py-2">{driver.age || "-"}</td>
                    <td className="px-4 py-2">{driver.phone || "-"}</td>
                    <td className="px-4 py-2">{driver.position?.name || "-"}</td>
                    <td className="px-4 py-2">{driver.address || "-"}</td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2 flex-wrap">
                         <Link to={`/driver-details/${driver._id}`}>
                                <i class="fa-regular fa-eye text-green-500 fa-lg"></i>
                                </Link>
                        <button
                          onClick={() => handleEditDriver(driver)}
                          className="btn btn-sm btn-primary"
                          title="تعديل"
                        >
                          <i className="fa-solid fa-pen text-blue-500" ></i>
                        </button>
                        <button
                          onClick={() => handleDeleteDriver(driver._id)}
                          disabled={isDeleting}
                          className=""
                          title="حذف"
                        >
                          <i className="fa-solid fa-trash text-red-600"></i>
                        </button>
                        <button
                          onClick={() => {
                            setSelectedDriverId(driver._id);
                            setShowActionModal(true);
                          }}
                          className="btn btn-sm btn-warning"
                          title="إجراءات"
                        >
                          <i className="fa-solid fa-cog text-gray-500"></i>
                        </button>
                       
                        <button
                          onClick={() => {
                            setSelectedDriverId(driver._id);
                            setShowNotificationModal(true);
                          }}
                          className="btn btn-sm btn-secondary"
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
          setSelectedDriver(null);
          resetEdit();
        }}
        title="تعديل بيانات السائق"
        width="max-w-4xl"
      >
        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              label="كلمة المرور (اختياري)"
              type="password"
              placeholder="أدخل كلمة المرور إذا كنت تريد تغييرها"
              error={editErrors.password?.message}
              {...registerEdit("password")}
            />

         

            <Input
              label="تاريخ الميلاد"
              type="date"
              error={editErrors.dateOfBirth?.message}
              {...registerEdit("dateOfBirth")}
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
              label="الفئة"
              icon={<i className="fa-solid fa-list"></i>}
              error={editErrors.categoryId?.message}
              options={categoriesData.map((c) => ({
                value: c._id,
                label: c.name,
              }))}
              {...registerEdit("categoryId")}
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
              label="رابط الموقع"
              type="url"
              placeholder="أدخل رابط الموقع"
              icon={<i className="fa-solid fa-link"></i>}
              error={editErrors.urlLocation?.message}
              {...registerEdit("urlLocation")}
            />

            <Input
              label="رقم المركبة"
              type="text"
              placeholder="أدخل رقم المركبة"
              error={editErrors.vehicleNumber?.message}
              {...registerEdit("vehicleNumber")}
            />

            <Input
              label="لون المركبة"
              type="text"
              placeholder="أدخل لون المركبة"
              error={editErrors.vehicleColor?.message}
              {...registerEdit("vehicleColor")}
            />

            <Input
              label="نوع المركبة"
              type="text"
              placeholder="أدخل نوع المركبة"
              error={editErrors.vehicleType?.message}
              {...registerEdit("vehicleType")}
            />

            <InputSelect
              label="الحالة"
              icon={<i className="fa-solid fa-power-off"></i>}
              options={[
                { value: "true", label: "متاح" },
                { value: "false", label: "غير متاح" },
              ]}
              {...registerEdit("online")}
            />
          </div>

          {/* File Uploads */}
          <div className="border-t pt-4 space-y-4">
            <h3 className="text-lg font-semibold mb-4">الصور والملفات</h3>
            
            <FileUploadWithPreview
              label="صورة البروفايل"
              name="profileImg"
              existingFiles={selectedDriver?.profileImg ? [selectedDriver.profileImg] : []}
              isProfileImg={true}
              register={registerEdit}
              canRemove={false}
            />

            <FileUploadWithPreview
              label="صورة بطاقة الهوية"
              name="idCardImg"
              existingFiles={selectedDriver?.idCardImg || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />

            <FileUploadWithPreview
              label="صورة الرخصة"
              name="licenseImg"
              existingFiles={selectedDriver?.licenseImg || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />

            <FileUploadWithPreview
              label="صور المركبة"
              name="vehiclesImgs"
              existingFiles={selectedDriver?.vehiclesImgs || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />

            <FileUploadWithPreview
              label="رخصة المركبة"
              name="licenseVehicleImgs"
              existingFiles={selectedDriver?.licenseVehicleImgs || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />
          </div>

          <div className="flex gap-2 justify-end border-t pt-4">
           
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
        title="إجراءات السائق"
        width="max-w-md"
      >
        <div className="space-y-2">
          <button
            onClick={() => handleDriverAction("confirm", selectedDriverId, true)}
            disabled={isConfirming}
            className="btn btn-success w-full"
          >
            توثيق الحساب
          </button>
          <button
            onClick={() => handleDriverAction("valid", selectedDriverId, true)}
            disabled={isValidating}
            className="btn btn-success w-full"
          >
            تفعيل الحساب
          </button>
          <button
            onClick={() => handleDriverAction("block", selectedDriverId, false)}
            disabled={isBlocking}
            className="btn btn-success w-full"
          >
            إلغاء الحظر
          </button>
          <button
            onClick={() => handleDriverAction("highlight", selectedDriverId, true)}
            disabled={isHighlighting}
            className="btn btn-success w-full"
          >
            تمييز الحساب
          </button>
          <hr />
          <button
            onClick={() => handleDriverAction("confirm", selectedDriverId, false)}
            disabled={isConfirming}
            className="btn btn-danger w-full"
          >
            إلغاء التوثيق
          </button>
          <button
            onClick={() => handleDriverAction("valid", selectedDriverId, false)}
            disabled={isValidating}
            className="btn btn-danger w-full"
          >
            تعطيل الحساب
          </button>
          <button
            onClick={() => handleDriverAction("block", selectedDriverId, true)}
            disabled={isBlocking}
            className="btn btn-danger w-full"
          >
            حظر السائق
          </button>
          <button
            onClick={() => handleDriverAction("highlight", selectedDriverId, false)}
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
          setSelectedDriverId(null);
        }}
        title="إرسال إشعار للسائق"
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
            label="النص"
            type="text"
            placeholder="أدخل نص الإشعار"
            icon={<i className="fa-solid fa-message"></i>}
            error={notifErrors.body?.message}
            {...registerNotif("body")}
          />

          <div className="flex gap-2 justify-end">
            <button
              type="button"
              onClick={() => {
                setShowNotificationModal(false);
                resetNotif();
                setSelectedDriverId(null);
              }}
              className="btn btn-secondary"
            >
              إلغاء
            </button>
            <button type="submit" disabled={isSendingNotif} className="btn btn-primary">
              {isSendingNotif ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                "إرسال"
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Offers Modal */}
      <Modal
        isOpen={showOffersModal}
        onClose={() => {
          setShowOffersModal(false);
          setOffersData([]);
        }}
        title="عروض السائق"
        width="max-w-2xl"
      >
        {isLoadingOffers ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : offersData.length === 0 ? (
          <div className="text-center py-4 text-gray-500">لا توجد عروض</div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {offersData.map((offer) => (
              <div
                key={offer._id}
                className="p-3 bg-gray-50 rounded border border-gray-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-semibold">{offer.title || "-"}</p>
                    <p className="text-sm text-gray-600">{offer.description || "-"}</p>
                    <p className="text-sm font-bold text-green-600 mt-1">
                      السعر: {offer.price} ريال
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Reviews Modal */}
      <Modal
        isOpen={showReviewsModal}
        onClose={() => {
          setShowReviewsModal(false);
          setReviewsData([]);
        }}
        title="تقييمات السائق"
        width="max-w-2xl"
      >
        {isLoadingReviews ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : reviewsData.length === 0 ? (
          <div className="text-center py-4 text-gray-500">لا توجد تقييمات</div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {reviewsData.map((review) => (
              <div
                key={review._id}
                className="p-3 bg-gray-50 rounded border border-gray-200"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <p className="font-semibold">{review.userName || "-"}</p>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <i
                          key={i}
                          className={`fa-solid fa-star ${
                            i < (review.rate || 0)
                              ? "text-yellow-500"
                              : "text-gray-300"
                          }`}
                        ></i>
                      ))}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {review.comment || "-"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
