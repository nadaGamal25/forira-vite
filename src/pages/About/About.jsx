import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import Table from '../../components/Table';
import { queryClient } from '../../lib/QueryClient';
import {
    useAboutus,
    useCreateAboutus,
    useDeleteAboutus,
} from '../../services/aboutServices';
import { aboutusSchema } from '../../validationSchema/aboutusSchema';
export default function About() {
  // React Query hooks
  const { data = [], isLoading } = useAboutus();
  const { mutate: createAboutus, isPending: isCreating } = useCreateAboutus();
  const { mutate: deleteAboutus, isPending: isDeleting } = useDeleteAboutus();

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(aboutusSchema),
  });

  // Handle form submission
  const onSubmit = (formData) => {
    createAboutus(formData, {
      onSuccess: () => {
        toast.success('تمت إضافة المعلومة بنجاح');
        reset();
        queryClient.invalidateQueries({ queryKey: ['aboutus'] });
      },
      onError: (error) => {
        const errorMsg = error.msg || error.message || 'حدث خطأ أثناء الإضافة';
        toast.error(errorMsg);
      },
    });
  };

  // Handle about us deletion
  const handleDelete = (item) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذه المعلومة؟')) {
      deleteAboutus(item._id, {
        onSuccess: () => {
          toast.success('تم حذف المعلومة بنجاح');
          queryClient.invalidateQueries({ queryKey: ['aboutus'] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || 'حدث خطأ أثناء الحذف';
          toast.error(errorMsg);
        },
      });
    }
  };

  // Prepare table columns
  const columns = [
    { key: 'index', header: '#' },
    { key: 'about', header: 'حول التطبيق' },
    { key: 'actions', header: '' },
  ];

  return (
    <div>
      {/* Add About Us Form Section */}
      <div>
        <PageHeader title="إضافة معلومات عن التطبيق" />

        <div className="gray-box">
          <form onSubmit={handleSubmit(onSubmit)}>
            <label className="block mb-2 text-sm font-medium text-(--basic-color)"> معلومات عن التطبيق</label>
            <textarea
              className='w-full bg-white border border-(--basic-color) rounded-md p-2 mb-3'
              rows={8}
              placeholder="أدخل معلومات عن التطبيق"
              {...register('about')}
            />
            <span>{errors.about?.message}</span>

            <div className="text-center">
              <button type="submit" disabled={isCreating} className="btn-basic">
                {isCreating ? (
                  <i className="fa-solid fa-spinner fa-spin"></i>
                ) : (
                  'إضافة'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* About Us Table Section */}
      <div className="clients-table p-4 my-8">
        {isLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <Table columns={columns} data={data}>
            {data &&
              data.map((item, index) => (
                <tr key={item._id}>
                  <td>{index + 1}</td>
                  <td>{item.about || '-'}</td>
                  <td>
                    <button
                      onClick={() => handleDelete(item)}
                      className="m-2"
                      title="حذف"
                    >
                      <i className="fa-solid fa-trash text-red-600"></i>
                    </button>
                  </td>
                </tr>
              ))}
          </Table>
        )}
      </div>
    </div>
  );
}
