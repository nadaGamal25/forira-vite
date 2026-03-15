import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'react-toastify';
import Input from '../../components/Input';
import Table from '../../components/Table';
import PageHeader from '../../components/PageHeader';

import { qandaSchema } from '../../validationSchema/qandaSchema';
import { queryClient } from '../../lib/QueryClient';
import { useCreateQanda, useDeleteQanda, useQanda, useUpdateQanda } from '../../services/qAndAServices';
import Modal from '../../components/Modal';

export default function QandA() {
  const [editingData, setEditingData] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // React Query hooks
  const { data = [], isLoading } = useQanda();
  const { mutate: createQanda, isPending: isCreating } = useCreateQanda();
  const { mutate: updateQanda, isPending: isUpdating } = useUpdateQanda();
  const { mutate: deleteQanda, isPending: isDeleting } = useDeleteQanda();

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(qandaSchema),
  });

  // Handle form submission
  const onSubmit = (formData) => {
    createQanda(formData, {
      onSuccess: () => {
        toast.success('تمت إضافة السؤال بنجاح');
        reset();
        queryClient.invalidateQueries({ queryKey: ['qanda'] });
      },
      onError: (error) => {
        const errorMsg = error.msg || error.message || 'حدث خطأ أثناء الإضافة';
        toast.error(errorMsg);
      },
    });
  };

  // Handle Q&A edit
  const handleEdit = (item) => {
    setEditingData({ ...item });
    setShowEditModal(true);
  };

  // Handle edit form submission
  const handleEditSubmit = (e) => {
    e.preventDefault();
    if (!editingData.question || !editingData.answer) {
      toast.error('جميع الحقول مطلوبة');
      return;
    }
    updateQanda(
      {
        id: editingData._id,
        formData: {
          question: editingData.question,
          answer: editingData.answer,
        },
      },
      {
        onSuccess: () => {
          toast.success('تم التعديل بنجاح');
          setShowEditModal(false);
          setEditingData(null);
          queryClient.invalidateQueries({ queryKey: ['qanda'] });
        },
        onError: (error) => {
          const errorMsg = error.msg || error.message || 'حدث خطأ أثناء التعديل';
          toast.error(errorMsg);
        },
      }
    );
  };

  // Handle Q&A deletion
  const handleDelete = (item) => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف هذا السؤال؟')) {
      deleteQanda(item._id, {
        onSuccess: () => {
          toast.success('تم حذف السؤال بنجاح');
          queryClient.invalidateQueries({ queryKey: ['qanda'] });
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
    { key: 'question', header: 'السؤال' },
    { key: 'answer', header: 'الجواب' },
    { key: 'actions', header: '' },
  ];

  return (
    <div>
      {/* Add Q&A Form Section */}
      <div>
        <PageHeader title="إضافة سؤال وجواب جديد" />

        <div className="gray-box">
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input
              label="السؤال"
              type="text"
              placeholder="أدخل السؤال"
              icon={<i className="fa-solid fa-question"></i>}
              error={errors.question?.message}
              {...register('question')}
            />

            <Input
              label="الجواب"
              type="text"
              placeholder="أدخل الجواب"
              icon={<i className="fa-solid fa-lightbulb"></i>}
              error={errors.answer?.message}
              {...register('answer')}
            />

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

      {/* Q&A Table Section */}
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
                  <td>{item.question || '-'}</td>
                  <td>{item.answer || '-'}</td>
                  <td>
                    <button
                      onClick={() => handleDelete(item)}
                      className="m-2"
                      title="حذف"
                    >
                      <i className="fa-solid fa-trash text-red-600"></i>
                    </button>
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

      {/* Edit Modal */}
       <Modal
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        title="تعديل"
      >
       <div className='p-2'>
        <form onSubmit={handleEditSubmit}>
                <div className="modal-body">
                  <div className="mb-3">
                    <label className="label-basic">السؤال</label>
                    <input
                      type="text"
                      className="input-basic"
                      value={editingData?.question}
                      onChange={(e) =>
                        setEditingData({ ...editingData, question: e.target.value })
                      }
                    />
                  </div>
                  <div className="mb-3">
                    <label className="label-basic">الجواب</label>
                    <input
                      type="text"
                      className="input-basic"
                      value={editingData?.answer}
                      onChange={(e) =>
                        setEditingData({ ...editingData, answer: e.target.value })
                      }
                    />
                  </div>
                </div>
                <div className="modal-footer">
                  
                  <button
                    type="submit"
                    className="btn-basic"
                    disabled={isUpdating}
                  >
                    {isUpdating ? (
                      <i className="fa-solid fa-spinner fa-spin"></i>
                    ) : (
                      'تعديل'
                    )}
                  </button>
                </div>
              </form>
                </div>
      </Modal>
    
    </div>
  );
}
