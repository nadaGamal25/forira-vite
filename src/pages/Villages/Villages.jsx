import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Input from "../../components/Input";
import PageHeader from "../../components/PageHeader";
import Table from "../../components/Table";
import { queryClient } from "../../lib/QueryClient";
import {
    useCreateVillage,
    useDeleteVillage,
    useVillages,
} from "../../services/villagesServices";
import { villageSchema } from "../../validationSchema/villageSchema";

export default function Villages() {
  // React Query hooks
  const { data: villages = [], isLoading: isVillagesLoading } =
    useVillages();
  const { mutate: createVillage, isPending: isCreating } =
    useCreateVillage();
  const { mutate: deleteVillage, isPending: isDeleting } =
    useDeleteVillage();

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(villageSchema),
  });

  // Handle form submission
  const onSubmit = (data) => {
    createVillage(data, {
      onSuccess: (res) => {
        toast.success("تمت إضافة القرية بنجاح");
        reset();
        queryClient.invalidateQueries({ queryKey: ["villages"] });
      },
      onError: (error) => {
        const errorMsg =
          error.msg || error.message || "حدث خطأ أثناء الإضافة";
        toast.error(errorMsg);
      },
    });
  };

  // Handle village deletion
  const handleDelete = (village) => {
    if (
      window.confirm("هل أنت متأكد من رغبتك في حذف هذه القرية؟")
    ) {
      deleteVillage(village._id, {
        onSuccess: () => {
          toast.success("تم حذف القرية بنجاح");
          queryClient.invalidateQueries({ queryKey: ["villages"] });
        },
        onError: (error) => {
          const errorMsg =
            error.message || "حدث خطأ أثناء الحذف";
          toast.error(errorMsg);
        },
      });
    }
  };

  // Prepare table columns
  const columns = [
    { key: "index", header: "#" },
    { key: "name", header: "الاسم" },
    { key: "actions", header: "" },
  ];

  return (
    <div className="">
      {/* Add Village Form Section */}
      <div className="">
        <PageHeader title="إضافة قرية جديدة" />

        <div className="gray-box">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Name Input */}
            <Input
              label="اسم القرية :"
              type="text"
              placeholder="أدخل اسم القرية"
              icon={<i className="fa-solid fa-house"></i>}
              error={errors.name?.message}
              {...register("name")}
            />

            {/* Submit Button */}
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
      </div>

      {/* Villages Table Section */}
      <div className="clients-table p-4 my-8">
        {isVillagesLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <Table columns={columns} data={villages}>
            {villages &&
              villages.map((item, index) => {
                return (
                  <tr key={item._id}>
                    <td>{index + 1}</td>
                    <td>{item.name || "-"}</td>
                    <td>
                      <button
                        onClick={() => handleDelete(item)}
                        className="m-2"
                      >
                        <i className="fa-solid fa-trash text-red-600"></i>
                      </button>
                    </td>
                  </tr>
                );
              })}
          </Table>
        )}
      </div>
    </div>
  );
}
