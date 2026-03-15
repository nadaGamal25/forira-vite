import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import Input from '../../components/Input';
import InputSelect from '../../components/InputSelect';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import FileUploadWithPreview from '../../components/FileUploadWithPreview';
import { handleFileUploads } from '../../utils/fileUploadHandler';
import {
  useDriverDetails,
  useDriverOffers,
  useDriverReviews,
  useUpdateDriver,
  useConfirmDriver,
  useValidDriver,
  useBlockDriver,
  useHighlightDriver,
  useDeleteDriver,
  useSendDriverNotification,
  useDeleteOffer,
  useDeleteReview,
} from '../../services/driversServices';
import { useCategories } from '../../services/categoriesServices';
import { usePositions } from '../../services/positionsServices';
import { driverUpdateSchema, driverNotificationSchema } from '../../validationSchema/driversSchema';

export default function DriverDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Modal states
  const [showEditModal, setShowEditModal] = useState(false);
  const [showOffersModal, setShowOffersModal] = useState(false);
  const [showReviewsModal, setShowReviewsModal] = useState(false);
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [selectedImages, setSelectedImages] = useState([]);
  const [showCarousel, setShowCarousel] = useState(false);
  const [reviewsData, setReviewsData] = useState([]);
  // Fetch data
  const { data: driver, isLoading } = useDriverDetails(id);
  const { data: categories = [] } = useCategories();
  const { data: positions = [] } = usePositions();
  const { data: offers, isPending: isLoadingOffers } = useDriverOffers(id);
  const { data: reviews, isPending: isLoadingReviews } = useDriverReviews(id);

  // Mutations
  const { mutate: updateDriver, isPending: isUpdating } = useUpdateDriver();
  const { mutate: confirmDriver, isPending: isConfirming } = useConfirmDriver();
  const { mutate: validDriver, isPending: isValidating } = useValidDriver();
  const { mutate: blockDriver, isPending: isBlocking } = useBlockDriver();
  const { mutate: highlightDriver, isPending: isHighlighting } = useHighlightDriver();
  const { mutate: deleteDriver, isPending: isDeleting } = useDeleteDriver();
  const { mutate: deleteOffer, isPending: isDeletingOffer } = useDeleteOffer();
  const { mutate: deleteReview, isPending: isDeletingReview } = useDeleteReview();
  const { mutate: sendNotification, isPending: isSendingNotif } = useSendDriverNotification();

  // Form for edit
  const {
    register: registerEdit,
    handleSubmit: handleEditSubmit,
    reset: resetEdit,
    formState: { errors: editErrors },
  } = useForm({
    resolver: zodResolver(driverUpdateSchema),
  });

  // Form for notification
  const {
    register: registerNotif,
    handleSubmit: handleNotifSubmit,
    reset: resetNotif,
    formState: { errors: notifErrors },
  } = useForm({
    resolver: zodResolver(driverNotificationSchema),
  });

  // Handle edit modal open
  const handleOpenEditModal = () => {
    if (driver) {
      resetEdit({
        name: driver.name || '',
        email: driver.email || '',
        phone: driver.phone || '',
        description: driver.description || '',
        position: driver.position?._id || '',
        village: driver.village || '',
        address: driver.address || '',
        urlLocation: driver.urlLocation || '',
        categoryId: driver.categoryId?._id || '',
        dateOfBirth: driver.dateOfBirth || '',
        positionLocation: driver.positionLocation || '',
        vehicleNumber: driver.vehicleNumber || '',
        vehicleColor: driver.vehicleColor || '',
        vehicleType: driver.vehicleType || '',
      });
    }
    setShowEditModal(true);
  };

  // Handle edit submit
  const onEditSubmit = async (data) => {
    let formData = new FormData();
    
    // Add text fields
    Object.keys(data).forEach((key) => {
      if (data[key]) {
        formData.append(key, data[key]);
      }
    });

    // Handle all file uploads with old/new/remove logic
    formData = await handleFileUploads(formData, driver);

    updateDriver(
      { driverId: id, formData },
      {
        onSuccess: () => {
          toast.success('تم تحديث بيانات السائق بنجاح');
          setShowEditModal(false);
          queryClient.invalidateQueries({ queryKey: ['driver-details', id] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || 'حدث خطأ أثناء التحديث';
          toast.error(errorMsg);
        },
      }
    );
  };

  // Handle notification submit
  const onNotifSubmit = (formData) => {
    sendNotification(
      { driverId: id, title: formData.title, body: formData.body },
      {
        onSuccess: () => {
          toast.success('تم إرسال الإشعار بنجاح');
          setShowNotificationModal(false);
          resetNotif();
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || 'حدث خطأ أثناء الإرسال';
          toast.error(errorMsg);
        },
      }
    );
  };

  // Handle actions
  const handleConfirm = (value) => {
    confirmDriver(
      { driverId: id, value },
      {
        onSuccess: () => {
          toast.success(value ? 'تم تأكيد السائق بنجاح' : 'تم إلغاء تأكيد السائق');
          queryClient.invalidateQueries({ queryKey: ['driver-details', id] });
        },
        onError: (error) => {
          toast.error(error.msg || error.message || 'حدث خطأ');
        },
      }
    );
  };

  const handleValid = (value) => {
    validDriver(
      { driverId: id, value },
      {
        onSuccess: () => {
          toast.success(value ? 'تم تفعيل الاشتراك بنجاح' : 'تم إلغاء الاشتراك');
          queryClient.invalidateQueries({ queryKey: ['driver-details', id] });
        },
        onError: (error) => {
          toast.error(error.msg || error.message || 'حدث خطأ');
        },
      }
    );
  };

  const handleBlock = (value) => {
    blockDriver(
      { driverId: id, value },
      {
        onSuccess: () => {
          toast.success(value ? 'تم حظر السائق بنجاح' : 'تم إلغاء الحظر');
          queryClient.invalidateQueries({ queryKey: ['driver-details', id] });
        },
        onError: (error) => {
          toast.error(error.msg || error.message || 'حدث خطأ');
        },
      }
    );
  };

  const handleHighlight = (value) => {
    highlightDriver(
      { driverId: id, value },
      {
        onSuccess: () => {
          toast.success(value ? 'تم تمييز السائق بنجاح' : 'تم إلغاء التمييز');
          queryClient.invalidateQueries({ queryKey: ['driver-details', id] });
        },
        onError: (error) => {
          toast.error(error.msg || error.message || 'حدث خطأ');
        },
      }
    );
  };

  const handleDelete = () => {
    if (window.confirm('هل أنت متأكد من حذف هذا السائق؟')) {
      deleteDriver(id, {
        onSuccess: () => {
          toast.success('تم حذف السائق بنجاح');
          navigate('/drivers');
        },
        onError: (error) => {
          toast.error(error.msg || error.message || 'حدث خطأ أثناء الحذف');
        },
      });
    }
  };
    const handleDeleteOffer = (offerId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا العرض')) {
      deleteOffer(offerId, {
        onSuccess: () => {
          toast.success('تم حذف العرض بنجاح');
          queryClient.invalidateQueries({ queryKey: ['driver-offers', id] });
        },
        onError: (error) => {
          toast.error(error.msg || error.message || 'حدث خطأ أثناء الحذف');
        },
      });
    }
  };
    const handleDeleteReview = (reviewId) => {
    if (window.confirm('هل أنت متأكد من حذف هذا التقييم')) {
      deleteReview(reviewId, {
        onSuccess: () => {
          toast.success('تم حذف التقييم بنجاح');
          queryClient.invalidateQueries({ queryKey: ['driver-reviews', id] });

        },
        onError: (error) => {
          toast.error(error.msg || error.message || 'حدث خطأ أثناء الحذف');
        },
      });
    }
  };

  const openCarousel = (images) => {
    setSelectedImages(images || []);
    setShowCarousel(true);
    setCarouselIndex(0);
  };


  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <i className="fa-solid fa-spinner fa-spin text-2xl"></i>
      </div>
    );
  }

  if (!driver) {
    return (
      <div className="p-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          لم يتم العثور على بيانات السائق
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 bg-gray-50 min-h-screen">
      <PageHeader title={`بيانات السائق: ${driver.name}`} />

      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex-shrink-0">
            {driver.profileImg ? (
              <img
                src={driver.profileImg}
                alt={driver.name}
                className="w-40 h-40 rounded-lg object-cover border-4 border-blue-200"
              />
            ) : (
              <div className="w-40 h-40 bg-gray-200 rounded-lg flex items-center justify-center text-gray-500">
                لا توجد صورة
              </div>
            )}
          </div>

          <div className="flex-grow">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{driver.name}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-600">الهاتف</p>
                <p className="font-semibold">{driver.phone || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">البريد الإلكتروني</p>
                <p className="font-semibold">{driver.email || '-'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">التقييم</p>
                <p className="font-semibold text-yellow-600">{driver.rateAvg || '-'} ⭐</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">المنطقة</p>
                <p className="font-semibold">{driver.position?.name || '-'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">الإجراءات</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
          <button
            onClick={() => handleConfirm(!driver.isConfirmed)}
            disabled={isConfirming}
            className={`px-3 py-2 rounded text-white text-sm font-medium transition ${
              driver.isConfirmed
                ? 'bg-orange-500 hover:bg-orange-600'
                : 'bg-green-500 hover:bg-green-600'
            } disabled:opacity-50`}
          >
            {isConfirming ? <i className="fa-solid fa-spinner fa-spin"></i> : driver.isConfirmed ? 'إلغاء التأكيد' : 'تأكيد'}
          </button>

          <button
            onClick={() => handleValid(!driver.isValid)}
            disabled={isValidating}
            className={`px-3 py-2 rounded text-white text-sm font-medium transition ${
              driver.isValid
                ? 'bg-orange-500 hover:bg-orange-600'
                : 'bg-green-500 hover:bg-green-600'
            } disabled:opacity-50`}
          >
            {isValidating ? <i className="fa-solid fa-spinner fa-spin"></i> : driver.isValid ? 'إلغاء التفعيل' : 'تفعيل'}
          </button>

          <button
            onClick={() => handleBlock(!driver.isBlocked)}
            disabled={isBlocking}
            className={`px-3 py-2 rounded text-white text-sm font-medium transition ${
              driver.isBlocked
                ? 'bg-green-500 hover:bg-green-600'
                : 'bg-red-500 hover:bg-red-600'
            } disabled:opacity-50`}
          >
            {isBlocking ? <i className="fa-solid fa-spinner fa-spin"></i> : driver.isBlocked ? 'إلغاء الحظر' : 'حظر'}
          </button>

          <button
            onClick={() => handleHighlight(!driver.isHighlighted)}
            disabled={isHighlighting}
            className={`px-3 py-2 rounded text-white text-sm font-medium transition ${
              driver.isHighlighted
                ? 'bg-gray-500 hover:bg-gray-600'
                : 'bg-yellow-500 hover:bg-yellow-600'
            } disabled:opacity-50`}
          >
            {isHighlighting ? <i className="fa-solid fa-spinner fa-spin"></i> : driver.isHighlighted ? 'إلغاء التمييز' : 'تمييز'}
          </button>

          <button
            onClick={() => setShowNotificationModal(true)}
            className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded text-sm font-medium transition disabled:opacity-50"
            disabled={isSendingNotif}
          >
            إشعار
          </button>

          <button
            onClick={handleOpenEditModal}
            className="px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded text-sm font-medium transition"
          >
            تعديل
          </button>

          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded text-sm font-medium transition disabled:opacity-50"
          >
            {isDeleting ? <i className="fa-solid fa-spinner fa-spin"></i> : 'حذف'}
          </button>
        </div>
      </div>

      {/* Driver Details */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-6">بيانات السائق</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Personal Info */}
          <div>
            <h4 className="font-bold text-green-600 mb-4">المعلومات الشخصية</h4>
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold">الاسم:</span> {driver.name || '-'}</p>
              <p><span className="font-semibold">الهاتف:</span> {driver.phone || '-'}</p>
              <p><span className="font-semibold">البريد:</span> {driver.email || '-'}</p>
              <p><span className="font-semibold">تاريخ الميلاد:</span> {driver.dateOfBirth || '-'}</p>
              <p><span className="font-semibold">الوصف:</span> {driver.description || '-'}</p>
            </div>
          </div>

          {/* Location Info */}
          <div>
            <h4 className="font-bold text-green-600 mb-4">معلومات الموقع</h4>
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold">المنطقة:</span> {driver.position?.name || '-'}</p>
              <p><span className="font-semibold">العنوان:</span> {driver.address || '-'}</p>
              <p><span className="font-semibold">موقع التوصيل:</span> {driver.positionLocation || '-'}</p>
              {driver.urlLocation && (
                <p>
                  <span className="font-semibold">الرابط:</span>{' '}
                  <a href={driver.urlLocation} target="_blank" rel="noopener noreferrer" className="text-blue-500">
                    عرض
                  </a>
                </p>
              )}
            </div>
          </div>

          {/* Work Info */}
          <div>
            <h4 className="font-bold text-green-600 mb-4">معلومات العمل</h4>
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold">الفئة:</span> {driver.categoryId?.name || '-'}</p>
              <p><span className="font-semibold">التقييم:</span> {driver.rateAvg || '-'}</p>
              <p><span className="font-semibold">التواصل:</span> {driver.numberOfConnect || '0'}</p>
              <p>
                <span className="font-semibold">متاح:</span>
                <span className={driver.online ? 'text-green-600 ml-2' : 'text-red-600 ml-2'}>
                  {driver.online ? '✓' : '✗'}
                </span>
              </p>
            </div>
          </div>

          {/* Vehicle Info */}
          <div>
            <h4 className="font-bold text-green-600 mb-4">معلومات المركبة</h4>
            <div className="space-y-2 text-sm">
              <p><span className="font-semibold">الرقم:</span> {driver.vehicleNumber || '-'}</p>
              <p><span className="font-semibold">اللون:</span> {driver.vehicleColor || '-'}</p>
              <p><span className="font-semibold">النوع:</span> {driver.vehicleType || '-'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Images & Documents */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-6">الصور والوثائق</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {driver.profileImg && (
            <div>
              <h4 className="font-bold text-green-600 mb-3">صورة الملف الشخصي</h4>
              <img src={driver.profileImg} alt="Profile" className="w-full h-48 object-cover rounded" />
            </div>
          )}

          {driver.vehiclesImgs && driver.vehiclesImgs.length > 0 && (
            <div>
              <h4 className="font-bold text-green-600 mb-3">صور المركبة</h4>
              <button
                onClick={() => openCarousel(driver.vehiclesImgs)}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded text-sm font-medium"
              >
                عرض ({driver.vehiclesImgs.length})
              </button>
            </div>
          )}

          {driver.idCardImg && driver.idCardImg.length > 0 && (
            <div>
              <h4 className="font-bold text-green-600 mb-3">صور الهوية</h4>
              <button
                onClick={() => openCarousel(driver.idCardImg)}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded text-sm font-medium"
              >
                عرض ({driver.idCardImg.length})
              </button>
            </div>
          )}

          {driver.licenseImg && driver.licenseImg.length > 0 && (
            <div>
              <h4 className="font-bold text-green-600 mb-3">صور الرخصة</h4>
              <button
                onClick={() => openCarousel(driver.licenseImg)}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded text-sm font-medium"
              >
                عرض ({driver.licenseImg.length})
              </button>
            </div>
          )}

          {driver.licenseVehicleImgs && driver.licenseVehicleImgs.length > 0 && (
            <div>
              <h4 className="font-bold text-green-600 mb-3">رخصة المركبة</h4>
              <button
                onClick={() => openCarousel(driver.licenseVehicleImgs)}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-2 rounded text-sm font-medium"
              >
                عرض ({driver.licenseVehicleImgs.length})
              </button>
            </div>
          )}
        </div>
      </div>
       {/* offers and reviews */}
         <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">العروض و التقيمات</h3>
        <div className='flex gap-2'>
          <button className='btn-basic' 
          onClick={()=>setShowOffersModal(true)}>العروض</button>
              <button className='btn-basic' 
          onClick={()=>setShowReviewsModal(true)}>التقيمات</button>
       
        </div>
       </div>
      {/* Edit Modal */}
      {showEditModal && (
        <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="تعديل بيانات السائق">
          <form onSubmit={handleEditSubmit(onEditSubmit)} className="space-y-4">
            <Input
              label="الاسم"
              type="text"
              placeholder="أدخل اسم السائق"
              error={editErrors.name?.message}
              {...registerEdit('name')}
            />

            <Input
              label="البريد الإلكتروني"
              type="email"
              placeholder="أدخل البريد الإلكتروني"
              error={editErrors.email?.message}
              {...registerEdit('email')}
            />

            <Input
              label="الهاتف"
              type="text"
              placeholder="أدخل رقم الهاتف"
              error={editErrors.phone?.message}
              {...registerEdit('phone')}
            />

            <Input
              label="الوصف"
              type="text"
              placeholder="أدخل وصف السائق"
              error={editErrors.description?.message}
              {...registerEdit('description')}
            />

            <InputSelect
              label="المنطقة"
              options={positions.map((p) => ({ value: p._id, label: p.name }))}
              error={editErrors.position?.message}
              {...registerEdit('position')}
            />

            

            <Input
              label="العنوان"
              type="text"
              placeholder="أدخل العنوان"
              error={editErrors.address?.message}
              {...registerEdit('address')}
            />

            

            <Input
              label="رابط الموقع"
              type="url"
              placeholder="أدخل رابط الموقع"
              error={editErrors.urlLocation?.message}
              {...registerEdit('urlLocation')}
            />

            <InputSelect
              label="الفئة"
              options={categories.map((c) => ({ value: c._id, label: c.name }))}
              error={editErrors.categoryId?.message}
              {...registerEdit('categoryId')}
            />

            <Input
              label="تاريخ الميلاد"
              type="date"
              error={editErrors.dateOfBirth?.message}
              {...registerEdit('dateOfBirth')}
            />

            <Input
              label="رقم المركبة"
              type="text"
              placeholder="أدخل رقم المركبة"
              error={editErrors.vehicleNumber?.message}
              {...registerEdit('vehicleNumber')}
            />

            <Input
              label="لون المركبة"
              type="text"
              placeholder="أدخل لون المركبة"
              error={editErrors.vehicleColor?.message}
              {...registerEdit('vehicleColor')}
            />

            <Input
              label="نوع المركبة"
              type="text"
              placeholder="أدخل نوع المركبة"
              error={editErrors.vehicleType?.message}
              {...registerEdit('vehicleType')}
            />

            <FileUploadWithPreview
              label="صورة الملف الشخصي"
              name="profileImg"
              existingFiles={driver?.profileImg ? [driver.profileImg] : []}
              isProfileImg={true}
              register={registerEdit}
              canRemove={false}
            />

            <FileUploadWithPreview
              label="صور المركبة"
              name="vehiclesImgs"
              existingFiles={driver?.vehiclesImgs || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />

            <FileUploadWithPreview
              label="صور الهوية"
              name="idCardImg"
              existingFiles={driver?.idCardImg || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />

            <FileUploadWithPreview
              label="صور الرخصة"
              name="licenseImg"
              existingFiles={driver?.licenseImg || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />

            <FileUploadWithPreview
              label="رخصة المركبة"
              name="licenseVehicleImgs"
              existingFiles={driver?.licenseVehicleImgs || []}
              isProfileImg={false}
              register={registerEdit}
              canRemove={true}
            />

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={isUpdating}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded font-medium disabled:opacity-50"
              >
                {isUpdating ? <i className="fa-solid fa-spinner fa-spin"></i> : 'حفظ التعديلات'}
              </button>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-medium"
              >
                إلغاء
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Notification Modal */}
      {showNotificationModal && (
        <Modal isOpen={showNotificationModal} onClose={() => setShowNotificationModal(false)} title="إرسال إشعار">
          <form onSubmit={handleNotifSubmit(onNotifSubmit)} className="space-y-4">
            <Input
              label="العنوان"
              type="text"
              placeholder="أدخل عنوان الإشعار"
              error={notifErrors.title?.message}
              {...registerNotif('title')}
            />

            <Input
              label="النص"
              type="text"
              placeholder="أدخل نص الإشعار"
              error={notifErrors.body?.message}
              {...registerNotif('body')}
            />

            <div className="flex gap-2 pt-4">
              <button
                type="submit"
                disabled={isSendingNotif}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded font-medium disabled:opacity-50"
              >
                {isSendingNotif ? <i className="fa-solid fa-spinner fa-spin"></i> : 'إرسال'}
              </button>
              <button
                type="button"
                onClick={() => setShowNotificationModal(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-medium"
              >
                إلغاء
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Image Carousel */}
      {showCarousel && selectedImages.length > 0 && (
        <Modal
          isOpen={showCarousel}
          onClose={() => setShowCarousel(false)}
          title="عرض الصور"
        >
          <div className="flex flex-col items-center gap-4">
            <img
              src={selectedImages[carouselIndex]}
              alt={`Image ${carouselIndex + 1}`}
              className="w-full h-96 object-contain rounded"
            />
            <div className="flex gap-4 items-center">
              <button
                onClick={() =>
                  setCarouselIndex((prev) =>
                    prev > 0 ? prev - 1 : selectedImages.length - 1
                  )
                }
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
              >
                السابق
              </button>
              <span className="font-semibold">
                {carouselIndex + 1} / {selectedImages.length}
              </span>
              <button
                onClick={() =>
                  setCarouselIndex((prev) =>
                    prev < selectedImages.length - 1 ? prev + 1 : 0
                  )
                }
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
              >
                التالي
              </button>
            </div>
          </div>
        </Modal>
      )}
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
        ) : offers.length === 0 ? (
          <div className="text-center py-4 text-gray-500">لا توجد عروض</div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {offers.map((offer) => (
              <div
                key={offer._id}
                className="p-3 bg-gray-50 rounded border border-gray-200"
              >
                <div className="flex justify-between items-start">
                  <div>
                     <p className="text-sm font-bold text-green-600 mt-1">
                      السعر: {offer.price} EGP
                    </p>
                    <p className="text-sm text-gray-600">الحالة : {offer.status || "-"}</p>
                   
                  </div>
                  <div>
                    <button
                     onClick={() => handleDeleteOffer(offer._id)}
                          disabled={isDeletingOffer}>
                      <i className="fa-solid fa-trash text-red-600"></i>
                    </button>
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
        ) : reviews.length === 0 ? (
          <div className="text-center py-4 text-gray-500">لا توجد تقييمات</div>
        ) : (
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="p-3 bg-gray-50 rounded border border-gray-200"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex">
                      <img src={review.client.profileImg} alt="img" className='w-6 h-6'/>
                      <p className="font-semibold">{review.client.name || "-"}</p>
                    </div>
                    <p className="text-sm text-yellow-500 mt-1">
                      {review.rate || "-"}
                    </p>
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
                   <div>
                    <button
                     onClick={() => handleDeleteReview(review._id)}
                          disabled={isDeletingReview}>
                      <i className="fa-solid fa-trash text-red-600"></i>
                    </button>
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
