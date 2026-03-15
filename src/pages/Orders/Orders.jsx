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
import {
  useOrders,
  useUpdateOrder,
  useDeleteOrder,
  useCancelOrder,
  useEndOrder,
  useGetOffers,
} from "../../services/ordersServices";
import { usePositions } from "../../services/positionsServices";
import { orderSchema } from "../../validationSchema/ordersSchema";

export default function Orders() {
  const queryClient = useQueryClient();

  // Pagination & Filter State
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [filters, setFilters] = useState({});

  // Modal States
  const [showEditModal, setShowEditModal] = useState(false);
  const [showOffersModal, setShowOffersModal] = useState(false);
  const [showShoppingModal, setShowShoppingModal] = useState(false);
  const [showImagesModal, setShowImagesModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [offersData, setOffersData] = useState([]);
  const [shoppingData, setShoppingData] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);

  // React Query hooks
  const { data: ordersData = {}, isLoading: isLoadingOrders } = useOrders(
    currentPage,
    limit,
    filters
  );
  const { data: positionsData = [] } = usePositions();

  // Mutations
  const { mutate: updateOrder, isPending: isUpdating } = useUpdateOrder();
  const { mutate: deleteOrder, isPending: isDeleting } = useDeleteOrder();
  const { mutate: cancelOrder, isPending: isCanceling } = useCancelOrder();
  const { mutate: endOrder, isPending: isEnding } = useEndOrder();
  const { mutate: getOffers, isPending: isLoadingOffers } = useGetOffers();

  // Forms
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm({
    resolver: zodResolver(orderSchema),
  });

  // Handle filter changes
  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value || undefined,
    }));
    setCurrentPage(1);
  };

  // Handle edit order
  const handleEditOrder = (order) => {
    setSelectedOrder(order);
    resetEdit({
      clientName: order.clientName || "",
      clientPhone: order.clientPhone || "",
      clientPosition: order.clientPosition?._id || "",
      clientAddress: order.clientAddress || "",
      recieverName: order.recieverName || "",
      recieverPhone: order.recieverPhone || "",
      recieverPosition: order.recieverPosition?._id || "",
      recieverAddress: order.recieverAddress || "",
      price: order.price || "",
      nums: order.nums || "",
      type: order.type || "",
      deliveryType: order.deliveryType || "",
      goDate: order.goDate ? order.goDate.split("T")[0] : "",
      goTime: order.goTime || "",
      waitingTime: order.waitingTime || "",
      payType: order.payType || "",
      notes: order.notes || "",
      isTips: order.isTips || false,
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

    // Handle order images
    const imagesInput = document.querySelector('input[name="orderImgs"]');
    if (imagesInput?.files) {
      Array.from(imagesInput.files).forEach((file) => {
        formData.append("orderImgs", file);
      });
    }

    updateOrder(
      { orderId: selectedOrder._id, formData },
      {
        onSuccess: () => {
          toast.success("تم تحديث الطلب بنجاح");
          setShowEditModal(false);
          resetEdit();
          setSelectedOrder(null);
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء التحديث";
          toast.error(errorMsg);
        },
      }
    );
  };

  // Handle delete order
  const handleDeleteOrder = (orderId) => {
    if (window.confirm("هل أنت متأكد من رغبتك في حذف هذا الطلب؟")) {
      deleteOrder(orderId, {
        onSuccess: () => {
          toast.success("تم حذف الطلب بنجاح");
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء الحذف";
          toast.error(errorMsg);
        },
      });
    }
  };

  // Handle cancel order
  const handleCancelOrder = (orderId) => {
    if (window.confirm("هل أنت متأكد من رغبتك في إلغاء هذا الطلب؟")) {
      cancelOrder(orderId, {
        onSuccess: () => {
          toast.success("تم إلغاء الطلب بنجاح");
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء الإلغاء";
          toast.error(errorMsg);
        },
      });
    }
  };

  // Handle end order
  const handleEndOrder = (orderId) => {
    if (window.confirm("هل تريد إنهاء هذه الرحلة؟")) {
      endOrder(orderId, {
        onSuccess: () => {
          toast.success("تم إنهاء الرحلة بنجاح");
          queryClient.invalidateQueries({ queryKey: ["orders"] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || "حدث خطأ أثناء الإنهاء";
          toast.error(errorMsg);
        },
      });
    }
  };

  // Handle open offers modal
  const handleOpenOffers = (orderId) => {
    getOffers(orderId, {
      onSuccess: (data) => {
        setOffersData(data || []);
        setShowOffersModal(true);
      },
      onError: (error) => {
        toast.error(error.msg || "حدث خطأ أثناء جلب العروض");
      },
    });
  };

  // Handle open images modal
  const handleOpenImages = (images) => {
    setSelectedImages(images);
    setShowImagesModal(true);
  };

  // Prepare table columns
  const columns = [
    { key: "index", header: "#" },
    { key: "clientName", header: "المرسل" },
    { key: "clientPhone", header: "هاتف المرسل" },
    { key: "recieverName", header: "المستلم" },
    { key: "recieverPhone", header: "هاتف المستلم" },
    { key: "price", header: "السعر" },
    { key: "status", header: "الحالة" },
    { key: "actions", header: "الإجراءات" },
  ];

  return (
    <div>
      <PageHeader title="إدارة الطلبات" />

      {/* Filters Section */}
      <div className="gray-box mb-4 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <InputSelect
            label=""
            placeholder="منطقة المرسل"
            icon={<i className="fa-solid fa-map-pin"></i>}
            options={positionsData.map((p) => ({
              value: p._id,
              label: p.name,
            }))}
            onChange={(e) =>
              handleFilterChange("clientPositionId", e.target.value)
            }
          />

          <InputSelect
            label=""
            placeholder="منطقة المستلم"
            icon={<i className="fa-solid fa-map-pin"></i>}
            options={positionsData.map((p) => ({
              value: p._id,
              label: p.name,
            }))}
            onChange={(e) =>
              handleFilterChange("recieverPositionId", e.target.value)
            }
          />

          <Input
            label=""
            type="text"
            placeholder="اسم العميل"
            icon={<i className="fa-solid fa-user"></i>}
            onChange={(e) => handleFilterChange("clientName", e.target.value)}
          />

          <InputSelect
            label=""
            placeholder="الحالة"
            icon={<i className="fa-solid fa-info-circle"></i>}
            options={[
              { value: "", label: "الكل" },
              { value: "waiting", label: "في الانتظار" },
              { value: "current", label: "جاري" },
              { value: "ended", label: "انتهى" },
              { value: "canceled", label: "ملغي" },
            ]}
            onChange={(e) => handleFilterChange("status", e.target.value)}
          />

          <InputSelect
            label=""
            placeholder="نوع التوصيل"
            icon={<i className="fa-solid fa-box"></i>}
            options={[
              { value: "", label: "الكل" },
              { value: "persons", label: "توصيل أشخاص" },
              { value: "things", label: "توصيل طلبات" },
              { value: "special", label: "طلب خاص" },
            ]}
            onChange={(e) => handleFilterChange("deliveryType", e.target.value)}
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
            <option value="10">10</option>
            <option value="20">20</option>
            <option value="30">30</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>

      {/* Orders Table Section */}
      <div className="my-8 p-4">
        {isLoadingOrders ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <>
            <Table
              columns={columns}
              data={ordersData.orders || []}
              noDataMessage="لا توجد طلبات"
              pagination={{
                totalPages: ordersData.totalPages || 1,
                currentPage: currentPage,
                onPageChange: setCurrentPage,
              }}
            >
              {ordersData.orders &&
                ordersData.orders.map((order, index) => (
                  <tr key={order._id}>
                    <td className="px-4 py-2">
                      {(currentPage - 1) * limit + index + 1}
                    </td>
                    <td className="px-4 py-2">{order.clientName || "-"}</td>
                    <td className="px-4 py-2">{order.clientPhone || "-"}</td>
                    <td className="px-4 py-2">{order.recieverName || "-"}</td>
                    <td className="px-4 py-2">{order.recieverPhone || "-"}</td>
                    <td className="px-4 py-2">{order.price || "-"}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`badge ${
                          order.status === "ended"
                            ? "bg-success"
                            : order.status === "canceled"
                            ? "bg-danger"
                            : order.status === "current"
                            ? "bg-info"
                            : "bg-warning"
                        }`}
                      >
                        {order.status || "-"}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => handleEditOrder(order)}
                          className="btn btn-sm btn-primary"
                          title="تعديل"
                        >
                          <i className="fa-solid fa-pen text-blue-500"></i>
                        </button>
                        <button
                          onClick={() => handleCancelOrder(order._id)}
                          disabled={isCanceling}
                          className=""
                          title="حذف"
                        >
                          <i className="fa-solid fa-trash text-red-600"></i>
                        </button>
                         {order.shopping && order.shopping.length > 0 && (
                          <button
                            className=""
                            title="التسوق"
                            onClick={() => {
                              setShoppingData(order.shopping);
                              setShowShoppingModal(true);
                            }}
                          >
                            <i className="fa-solid fa-shopping-cart text-green-500"></i>
                          </button>
                        )}
                        {order.orderImgs && order.orderImgs.length > 0 && (
                          <button
                            onClick={() => handleOpenImages(order.orderImgs)}
                            className="btn btn-md btn-secondary"
                            title="الصور"
                          >
                            <i className="fa-solid fa-image text-gray-500"></i>
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenOffers(order._id)}
                          title="العروض"
                        >
                          <i class="fa-solid fa-fax text-yellow-500"></i>
                        </button>
                       
                        
                        <button
                          onClick={() => handleEndOrder(order._id)}
                          disabled={isEnding}
                          className="btn btn-sm btn-success"
                          title="إنهاء الرحلة"
                        >
                          إنهاء الرحلة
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
          setSelectedOrder(null);
          resetEdit();
        }}
        title="تعديل الطلب"
        width="max-w-4xl"
      >
        <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="اسم المرسل"
              type="text"
              placeholder="أدخل اسم المرسل"
              error={editErrors.clientName?.message}
              {...registerEdit("clientName")}
            />

            <Input
              label="هاتف المرسل"
              type="text"
              placeholder="أدخل هاتف المرسل"
              error={editErrors.clientPhone?.message}
              {...registerEdit("clientPhone")}
            />

            <InputSelect
              label="منطقة المرسل"
              options={positionsData.map((p) => ({
                value: p._id,
                label: p.name,
              }))}
              error={editErrors.clientPosition?.message}
              {...registerEdit("clientPosition")}
            />

            <Input
              label="عنوان المرسل"
              type="text"
              placeholder="أدخل عنوان المرسل"
              error={editErrors.clientAddress?.message}
              {...registerEdit("clientAddress")}
            />

            <Input
              label="اسم المستقبل"
              type="text"
              placeholder="أدخل اسم المستقبل"
              error={editErrors.recieverName?.message}
              {...registerEdit("recieverName")}
            />

            <Input
              label="هاتف المستقبل"
              type="text"
              placeholder="أدخل هاتف المستقبل"
              error={editErrors.recieverPhone?.message}
              {...registerEdit("recieverPhone")}
            />

            <InputSelect
              label="منطقة المستقبل"
              options={positionsData.map((p) => ({
                value: p._id,
                label: p.name,
              }))}
              error={editErrors.recieverPosition?.message}
              {...registerEdit("recieverPosition")}
            />

            <Input
              label="عنوان المستقبل"
              type="text"
              placeholder="أدخل عنوان المستقبل"
              error={editErrors.recieverAddress?.message}
              {...registerEdit("recieverAddress")}
            />

            <Input
              label="السعر"
              type="number"
              placeholder="أدخل السعر"
              error={editErrors.price?.message}
              {...registerEdit("price")}
            />

            <Input
              label="العدد"
              type="number"
              placeholder="أدخل العدد"
              error={editErrors.nums?.message}
              {...registerEdit("nums")}
            />

            <Input
              label="النوع"
              type="text"
              placeholder="أدخل النوع"
              error={editErrors.type?.message}
              {...registerEdit("type")}
            />

            <InputSelect
              label="نوع التوصيل"
              options={[
                { value: "persons", label: "توصيل أشخاص" },
                { value: "things", label: "توصيل طلبات" },
                { value: "special", label: "طلب خاص" },
              ]}
              error={editErrors.deliveryType?.message}
              {...registerEdit("deliveryType")}
            />

            <Input
              label="التاريخ"
              type="date"
              error={editErrors.goDate?.message}
              {...registerEdit("goDate")}
            />

            <Input
              label="الوقت"
              type="text"
              error={editErrors.goTime?.message}
              {...registerEdit("goTime")}
            />

            <Input
              label="مدة الانتظار"
              type="text"
              placeholder="أدخل مدة الانتظار"
              error={editErrors.waitingTime?.message}
              {...registerEdit("waitingTime")}
            />

            <Input
              label="نوع الدفع"
              type="text"
              placeholder="أدخل نوع الدفع"
              error={editErrors.payType?.message}
              {...registerEdit("payType")}
            />

            <Input
              label="ملاحظات"
              type="text"
              placeholder="أدخل الملاحظات"
              error={editErrors.notes?.message}
              {...registerEdit("notes")}
            />

           
          </div>

          <InputFile
            label="صور الطلب"
            name="orderImgs"
            accept="image/*"
            multiple={true}
          />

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

      {/* Offers Modal */}
      <Modal
        isOpen={showOffersModal}
        onClose={() => {
          setShowOffersModal(false);
          setOffersData([]);
        }}
        title="عروض الطلب"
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
                    <div className="flex gap-2 mb-1">
                        <img src={offer.driverId?.profileImg} alt="img" className="w-6 h-6"/>
                        <p className="font-semibold">{offer.driverId?.name || "-"}</p>
                    </div>
                    <p className="text-sm text-gray-600">
                      السعر المقترح: {offer.price} EGP
                    </p>
                    <p className="text-sm text-gray-600">
                      الحالة: {offer.status || "-"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Shopping Modal */}
      <Modal
        isOpen={showShoppingModal}
        onClose={() => {
          setShowShoppingModal(false);
          setShoppingData([]);
        }}
        title="بيانات التسوق"
        width="max-w-2xl"
      >
        {shoppingData.length === 0 ? (
          <div className="text-center py-4 text-gray-500">لا توجد بيانات</div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {shoppingData.map((item, index) => (
              <div
                key={index}
                className="p-3 bg-gray-50 rounded border border-gray-200"
              >
                 <h5>المتجر: {item.store}</h5>
                <ul>
                  {item.products.map((product) => (
                    <li key={product._id}>
                      المنتج: {product.name}, الكمية: {product.quantity}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Images Modal */}
      <Modal
        isOpen={showImagesModal}
        onClose={() => {
          setShowImagesModal(false);
          setSelectedImages([]);
        }}
        title="صور الطلب"
        width="max-w-2xl"
      >
        {selectedImages.length === 0 ? (
          <div className="text-center py-4 text-gray-500">لا توجد صور</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-h-96 overflow-y-auto p-2">
            {selectedImages.map((img, index) => (
              <img
                key={index}
                src={img}
                alt={`Order image ${index}`}
                className="w-full h-32 object-cover rounded border border-gray-200"
              />
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
}
