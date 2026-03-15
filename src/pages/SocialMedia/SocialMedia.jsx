import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import Input from "../../components/Input";
import Table from "../../components/Table";
import PageHeader from "../../components/PageHeader";

import { socialmediaSchema } from "../../validationSchema/socialmediaSchema";
import { queryClient } from "../../lib/QueryClient";
import {
  useCreateSocialmedia,
  useDeleteSocialmedia,
  useSocialmedia,
} from "../../services/socialMediaServices";

export default function SocialMedia() {

  const { data = {}, isLoading } = useSocialmedia();

  const { mutate: createSocialmedia, isPending: isCreating } =
    useCreateSocialmedia();

  const { mutate: deleteSocialmedia } =
    useDeleteSocialmedia();

  const [pages, setPages] = useState({});
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(socialmediaSchema),
  });

  // add page
  const addPage = () => {
    if (!newKey || !newValue) {
      toast.error("أدخل اسم المنصة والرابط");
      return;
    }

    setPages((prev) => ({
      ...prev,
      [newKey]: newValue,
    }));

    setNewKey("");
    setNewValue("");
  };

  // submit form
  const onSubmit = (formData) => {

    const payload = {
      ...formData,
      pages,
    };
 function handleDeleteBefore() {
      deleteSocialmedia(data._id, {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ["socialmedia"] });
        },
      });
    
}
    createSocialmedia(payload, {
      onSuccess: () => {
        handleDeleteBefore()
        toast.success("تمت الإضافة بنجاح");
        reset();
        setPages({});
      
      },
      onError: (error) => {
        toast.error(error?.message || "حدث خطأ");
      },
    });
  };

  const handleDelete = (item) => {
    if (window.confirm("هل أنت متأكد من الحذف؟")) {
      deleteSocialmedia(item._id, {
        onSuccess: () => {
          toast.success("تم الحذف");
          queryClient.invalidateQueries({ queryKey: ["socialmedia"] });
        },
      });
    }
  };
    // Prepare table columns
  const columns = [
    { key: 'index', header: '#' },
    { key: 'phone', header: 'الهاتف' },
    { key: 'email', header: 'الايميل' },
    { key: 'pages', header: '' },
    { key: 'actions', header: '' },
  ];

  return (
    <div>

      <PageHeader title="إضافة وسائل التواصل" />

      <div className="gray-box">
        <form onSubmit={handleSubmit(onSubmit)}>

          <Input
            label="رقم الهاتف"
            type="text"
            placeholder="أدخل رقم الهاتف"
            error={errors.phone?.message}
            {...register("phone")}
          />

          <Input
            label="البريد الإلكتروني"
            type="text"
            placeholder="أدخل البريد الإلكتروني"
            error={errors.email?.message}
            {...register("email")}
          />

          {/* add social page */}
          <div className="my-3">
            <label className="block mb-2 text-sm font-medium text-(--basic-color)">إضافة وسيلة تواصل</label>

            <input 
              className="mb-2 w-full border rounded-lg py-2 px-10 focus:outline-none focus:ring-2 focus:ring-(--basic-color) border-(--basic-color)"
              placeholder="اسم المنصة (facebook)"
              value={newKey}
              onChange={(e) => setNewKey(e.target.value)}
            />

            <input
              className="w-full border rounded-lg py-2 px-10 focus:outline-none focus:ring-2 focus:ring-(--basic-color) border-(--basic-color)"
              placeholder="الرابط"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
            />

            <button
              type="button"
              onClick={addPage}
              className="btn-basic mt-2"
            >
              +
            </button>
          </div>

          {/* show pages */}
          <div className="mb-4">
            {Object.entries(pages).map(([key, value]) => (
              <div key={key}>
                <strong>{key}</strong> : {value}
              </div>
            ))}
          </div>

          <div className="text-center">
            <button
              type="submit"
              disabled={isCreating}
              className="btn-basic"
            >
              {isCreating ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                "إضافة"
              )}
            </button>
          </div>

        </form>
      </div>

      {/* Social Media Table Section */}
      <div className="clients-table p-4 my-8">
        {isLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <Table columns={columns} data={data}>
            {data &&
                 <tr>
    <td>_</td>

    <td>{data.phone || "-"}</td>

    <td>{data.email || "-"}</td>

    <td>
      {data.pages && Object.entries(data.pages).length > 0 ? (
        Object.entries(data.pages).map(([key, value], idx) => (
          <div key={idx}>
            <strong>{key}:</strong> {value}
          </div>
        ))
      ) : (
        "-"
      )}
    </td>

    <td>
      <button
        onClick={() => handleDelete(data)}
        className="m-2"
      >
        <i className="fa-solid fa-trash text-red-600"></i>
      </button>
    </td>
  </tr>
              }
          </Table>
        )}
      </div>
    </div>
  );
}
