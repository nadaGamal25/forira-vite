
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import Table from '../../components/Table';
import { queryClient } from '../../lib/QueryClient';
import { useDeleteReview, useReviews } from '../../services/reviewsAppServices';

export default function ReviewsApp() {
  // React Query hooks
  const { data = [], isLoading } = useReviews();
  const { mutate: deleteReview, isPending: isDeleting } = useDeleteReview();

  // Handle review deletion
  const handleDelete = (item) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا التقييم؟')) {
      deleteReview(item._id, {
        onSuccess: () => {
          toast.success('تم حذف التقييم بنجاح');
          queryClient.invalidateQueries({ queryKey: ['reviews'] });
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
    { key: 'comment', header: 'التعليق' },
    { key: 'rating', header: 'التقييم' },
     { key: 'name', header: 'اسم المستخدم' }, 
     { key: 'phone', header: 'الهاتف' },
    { key: 'actions', header: '' },
  ];

  return (
    <div>
      <PageHeader title="التقييمات والآراء" />

      {/* Reviews Table Section */}
      <div className="clients-table p-4 my-8">
        {isLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : data && data.length === 0 ? (
          <div className="text-center py-4">لا توجد تقييمات حالياً</div>
        ) : (
          <Table columns={columns} data={data}>
            {data &&
              data.map((item, index) => (
                <tr key={item._id}>
                 <td>{index + 1}</td>
                <td>{item.comment || '-'}</td>
                  <td>
                      {item.rate || '-'} 
                  </td>
                    <td>{item.user.name || '-'}</td>
                  <td>{item.user.phone || '-'}</td>

                 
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

