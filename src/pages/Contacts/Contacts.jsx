import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import PageHeader from '../../components/PageHeader';
import Table from '../../components/Table';
import {
    useContacts,
    useDeleteContact,
} from '../../services/contactsServices';

export default function Contacts() {
  // React Query hooks
  const { data = [], isLoading } = useContacts();
  const { mutate: deleteContact, isPending: isDeleting } = useDeleteContact();

  const queryClient = useQueryClient();

  // Handle contact deletion
  const handleDelete = (item) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا التواصل؟')) {
      deleteContact(item._id, {
        onSuccess: () => {
          toast.success('تم حذف التواصل بنجاح');
          queryClient.invalidateQueries({ queryKey: ['contacts'] });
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
    { key: 'name', header: 'الاسم' },
    { key: 'phone', header: 'رقم الهاتف' },
    { key: 'message', header: 'الرسالة' },
    { key: 'actions', header: '' },
  ];

  return (
    <div>
      <PageHeader title="رسائل التواصل" />

      {/* Contacts Table Section */}
      <div className="clients-table p-4 my-8">
        {isLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : data && data.length === 0 ? (
          <div className="text-center py-4">لا توجد رسائل تواصل حالياً</div>
        ) : (
          <Table columns={columns} data={data}>
            {data &&
              data.map((item, index) => (
                <tr key={item._id}>
                  <td>{index + 1}</td>
                  <td>{item.name || '-'}</td>
                  <td>{item.phone || '-'}</td>
                  <td>{item.comment || '-'}</td>
                  <td>
                    {/* <button
                      onClick={() => handleDelete(item)}
                      className="m-2"
                      title="حذف"
                    >
                      <i className="fa-solid fa-trash text-red-600"></i>
                    </button> */}
                  </td>
                </tr>
              ))}
          </Table>
        )}
      </div>
    </div>
  );
}
