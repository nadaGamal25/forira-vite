import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import Input from "../../components/Input";
import PageHeader from "../../components/PageHeader";

import {
  useSendToClients,
  useSendToDrivers,
} from "../../services/notificationsServices";

import { notificationsSchema } from "../../validationSchema/notificationsSchema";

export default function Notifications() {

  // React Query mutations
  const { mutate: sendToClients, isPending: isSendingClients } =
    useSendToClients();

  const { mutate: sendToDrivers, isPending: isSendingDrivers } =
    useSendToDrivers();

  // Form
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(notificationsSchema),
    defaultValues: {
      title: "",
      body: "",
      target: "",
    },
  });

  const isPending = isSendingClients || isSendingDrivers;

  const onSubmit = (data) => {

    const mutation =
      data.target === "clients" ? sendToClients : sendToDrivers;

    mutation(
      {
        title: data.title,
        body: data.body,
      },
      {
        onSuccess: (response) => {
         toast.success(`تم الإرسال بنجاح: ${response.message}`);
          reset();
        },
        onError: (error) => {
          const errorMsg =
            error?.msg || error?.message || "حدث خطأ أثناء الإرسال";
          toast.error(errorMsg);
        },
      }
    );
  };

  return (
    <div>
      <PageHeader title="إرسال إشعارات" />

      <div className="gray-box">
        <form onSubmit={handleSubmit(onSubmit)}>

          {/* Target */}

          <div className="mb-4">
            <label className="label-basic">
              اختر الهدف
            </label>

            <div className="flex gap-6">

              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="clients"
                  {...register("target")}
                />
                إرسال للعملاء
              </label>

              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  value="drivers"
                  {...register("target")}
                />
                إرسال للسائقين
              </label>

            </div>

            {errors.target && (
              <p className="text-red-500 text-sm mt-1">
                {errors.target.message}
              </p>
            )}
          </div>

          {/* Title */}

          <Input
            label="العنوان"
            type="text"
            placeholder="أدخل عنوان الإشعار"
            icon={<i className="fa-solid fa-bell"></i>}
            error={errors.title?.message}
            {...register("title")}
          />

          {/* Body */}
          
            <label className="block mb-2 text-sm font-medium text-(--basic-color)">النص </label>
           
           <textarea
              className='w-full bg-white border border-(--basic-color) rounded-md p-2'
              rows={5}
              placeholder="أدخل نص الإشعار"
            {...register("body")}
            />

          {/* Submit */}

          <div className="text-center mt-4">
            <button
              type="submit"
              disabled={isPending}
              className="btn-basic"
            >
              {isPending ? (
                <i className="fa-solid fa-spinner fa-spin"></i>
              ) : (
                "إرسال"
              )}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}