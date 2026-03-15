import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import Input from '../../components/Input';
import Table from '../../components/Table';
import PageHeader from '../../components/PageHeader';

import { queryClient } from '../../lib/QueryClient';
import { useUpdateUserWallet, useUsersWallet } from '../../services/walletServices';
import { walletSchema } from '../../validationSchema/walletSchema';
import Modal from '../../components/Modal';

export default function UsersWallet() {
  const [showModal, setShowModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [selectedUserName, setSelectedUserName] = useState('');

  // React Query hooks
  const { data = [], isLoading } = useUsersWallet();
  const { mutate: updateUserWallet, isPending: isUpdating } =
    useUpdateUserWallet();

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(walletSchema),
  });

  // Handle wallet edit
  const handleEdit = (user) => {
    setSelectedUserId(user._id);
    setSelectedUserName(user.name);
    reset({ wallet: user.wallet || 0 });
    setShowModal(true);
  };

  // Handle form submission
  const onSubmit = (formData) => {
    if (selectedUserId) {
      updateUserWallet(
        {
          userId: selectedUserId,
          walletAmount: formData.wallet,
        },
        {
          onSuccess: (response) => {
            toast.success(response.message || 'تم تحديث المحفظة بنجاح');
            setShowModal(false);
            setSelectedUserId(null);
            setSelectedUserName('');
            reset();
            queryClient.invalidateQueries({ queryKey: ['users-wallet'] });
          },
          onError: (error) => {
            const errorMsg =
              error.msg || error.message || 'حدث خطأ أثناء التحديث';
            toast.error(errorMsg);
          },
        }
      );
    }
  };

  // Prepare table columns
  const columns = [
    { key: 'index', header: '#' },
    { key: 'name', header: 'اسم المستخدم' },
    { key: 'phone', header: 'الهاتف' },
     { key: 'role', header: 'الدور' },
      { key: 'ordersNums', header: 'عدد الاوردرات' },
    { key: 'wallet', header: 'رصيد المحفظة' },
    { key: 'actions', header: '' },
  ];

  return (
    <div>
      <PageHeader title="محافظ المستخدمين" />

      {/* Users Wallet Table Section */}
      <div className="clients-table p-4 my-8">
        {isLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : data && data.length === 0 ? (
          <div className="text-center py-4">لا يوجد مستخدمون حالياً</div>
        ) : (
          <Table columns={columns} data={data}>
            {data &&
              data.map((item, index) => (
                <tr key={item._id}>
                  <td>{index + 1}</td>
                  <td>{item.name || '-'}</td>
                  <td>{item.phone || '-'}</td>
                  <td>{item.role || '-'}</td>
                  <td>{item.numberOfOrders || '-'}</td>
                  <td>{item.wallet || 0}</td>
                  <td>
                    <button
                      onClick={() => handleEdit(item)}
                      className="m-2"
                      title="تعديل"
                    >
                      <i className="fa-solid fa-pen text-blue-600"></i>
                    </button>
                  </td>
                </tr>
              ))}
          </Table>
        )}
      </div>

      {/* Edit Wallet Modal */}
            <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="المحفظة"
      >
       <div >
        <form onSubmit={handleSubmit(onSubmit)}>
                  <Input
                    label="رصيد المحفظة"
                    type="number"
                    placeholder="أدخل رصيد المحفظة"
                    icon={<i className="fa-solid fa-wallet"></i>}
                    error={errors.wallet?.message}
                    {...register('wallet')}
                  />
                   <button
                    type="submit"
                    className="btn-basic"
                    disabled={isUpdating}

                  >
                    {isUpdating ? (
                      <i className="fa-solid fa-spinner fa-spin"></i>
                    ) : (
                      'تحديث'
                    )}
                  </button>
                  </form>
                </div>
      </Modal>

    
    </div>
  );
}
