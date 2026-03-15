import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import Input from '../../components/Input';
import InputSelect from '../../components/InputSelect';
import PageHeader from '../../components/PageHeader';
import { useCategories } from '../../services/categoriesServices';
import { usePositions } from '../../services/positionsServices';
import { useCreateUser } from '../../services/userServices';
import { useVillages } from '../../services/villagesServices';
import { userSchema } from '../../validationSchema/userSchema';
import { queryClient } from '../../lib/QueryClient';

export default function AddUser() {

  // React Query hooks for dropdown data
  const { data: categories = [] } = useCategories();
  const { data: positions = [] } = usePositions();
  const { data: villages = [] } = useVillages();
  
  // Create user mutation
  const { mutate: createUser, isPending: isCreating } = useCreateUser();

  // Form setup with Zod validation
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(userSchema),
  });

  const role = watch('role');

  // Transform data for select options
  const categoryOptions = categories.map((cat) => ({
    value: cat._id,
    label: cat.name,
  }));

  const positionOptions = positions.map((pos) => ({
    value: pos._id,
    label: pos.name,
  }));

  const villageOptions = villages.map((vil) => ({
    value: vil._id,
    label: vil.name,
  }));

  const roleOptions = [
    { value: 'client', label: 'عميل' },
    { value: 'driver', label: 'سائق' },
  ];

  // Handle form submission
  const onSubmit = (data) => {
    createUser(data, {
      onSuccess: (response) => {
        toast.success('تم إنشاء الحساب بنجاح');
        reset();
        // queryClient.invalidateQueries({ queryKey: ['users'] });
      },
      onError: (error) => {
        const errorMsg =
          error.message || error.msg || 'حدث خطأ أثناء إنشاء الحساب';
        toast.error(errorMsg);
      },
    });
  };

  return (
    <div>
      <PageHeader title="إضافة مستخدم جديد" />

      <div className="gray-box">
        <form onSubmit={handleSubmit(onSubmit)}>
          {/* Personal Information Section */}
          <div className="mb-6">
            <h5 className="text-lg font-semibold mb-4">البيانات الشخصية</h5>

            <Input
              label="الاسم "
              type="text"
              placeholder="أدخل الاسم "
              icon={<i className="fa-solid fa-user"></i>}
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="البريد الإلكتروني"
              type="email"
              placeholder="أدخل البريد الإلكتروني"
              icon={<i className="fa-solid fa-envelope"></i>}
              error={errors.email?.message}
              {...register('email')}
            />

            <Input
              label="رقم الهاتف"
              type="text"
              placeholder="أدخل رقم الهاتف"
              icon={<i className="fa-solid fa-phone"></i>}
              error={errors.phone?.message}
              {...register('phone')}
            />

            <Input
              label="تاريخ الميلاد"
              type="date"
              error={errors.dateOfBirth?.message}
              {...register('dateOfBirth')}
            />

            
          </div>

          {/* Location Section */}
          <div className="mb-6">
            <h5 className="text-lg font-semibold mb-4">بيانات الموقع</h5>

            <InputSelect
              label="المنطقة"
              placeholder="اختر المنطقة"
              icon={<i className="fa-solid fa-location-dot"></i>}
              options={positionOptions}
              error={errors.position?.message}
              {...register('position')}
            />

            <Input
              label="العنوان"
              type="text"
              placeholder="أدخل العنوان"
              icon={<i className="fa-solid fa-map-pin"></i>}
              error={errors.address?.message}
              {...register('address')}
            />
            {/* <InputSelect
              label="القرية"
              placeholder="اختر القرية"
              icon={<i className="fa-solid fa-tree"></i>}
              options={villageOptions}
              error={errors.village?.message}
              {...register('village')}
            /> */}
          </div>

          {/* Account Section */}
          <div className="mb-6">
            <h5 className="text-lg font-semibold mb-4">بيانات الحساب</h5>

            <InputSelect
              label="الدور"
              placeholder="اختر الدور"
              icon={<i className="fa-solid fa-id-badge"></i>}
              options={roleOptions}
              error={errors.role?.message}
              {...register('role')}
            />

            {role === 'driver' && (
              <InputSelect
                label="فئة السائق"
                placeholder="اختر فئة السائق"
                icon={<i className="fa-solid fa-list"></i>}
                options={categoryOptions}
                error={errors.categoryId?.message}
                {...register('categoryId')}
              />
            )}

            <Input
              label="كلمة المرور"
              type="password"
              placeholder="أدخل كلمة المرور"
              icon={<i className="fa-solid fa-lock"></i>}
              error={errors.password?.message}
              {...register('password')}
            />

            <Input
              label="تأكيد كلمة المرور"
              type="password"
              placeholder="أعد إدخال كلمة المرور"
              icon={<i className="fa-solid fa-lock"></i>}
              error={errors.confirmPassword?.message}
              {...register('confirmPassword')}
            />
          </div>

          {/* Submit Button */}
          <div className="text-center">
            <button type="submit" disabled={isCreating} className="btn-basic">
              {isCreating ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                'إنشاء حساب'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
