import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import Input from "../../components/Input";
import PageHeader from "../../components/PageHeader";
import Table from "../../components/Table";
import { queryClient } from "../../lib/QueryClient";
import {
    useCreatePosition,
    useDeletePosition,
    usePositions,
} from "../../services/positionsServices";
import { positionSchema } from "../../validationSchema/positionSchema";

export default function Positions() {
  // React Query hooks
  const { data: positions = [], isLoading: isPositionsLoading } =
    usePositions();
  const { mutate: createPosition, isPending: isCreating } =
    useCreatePosition();
  const { mutate: deletePosition, isPending: isDeleting } =
    useDeletePosition();

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(positionSchema),
  });

  // Handle form submission
  const onSubmit = (data) => {
    createPosition(data, {
      onSuccess: (res) => {
        toast.success("تمت إضافة المنطقة بنجاح");
        reset();
        queryClient.invalidateQueries({ queryKey: ["positions"] });
      },
      onError: (error) => {
        const errorMsg =
          error.msg || error.message || "حدث خطأ أثناء الإضافة";
        toast.error(errorMsg);
      },
    });
  };

  // Handle position deletion
  const handleDelete = (position) => {
    if (
      window.confirm("هل أنت متأكد من رغبتك في حذف هذه المنطقة؟")
    ) {
      deletePosition(position._id, {
        onSuccess: () => {
          toast.success("تم حذف المنطقة بنجاح");
          queryClient.invalidateQueries({ queryKey: ["positions"] });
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
      {/* Add Position Form Section */}
      <div className="">
        <PageHeader title="إضافة منطقة جديدة" />

        <div className="gray-box">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Name Input */}
            <Input
              label="اسم المنطقة :"
              type="text"
              placeholder="أدخل اسم المنطقة"
              icon={<i className="fa-solid fa-map-pin"></i>}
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

      {/* Positions Table Section */}
      <div className="clients-table p-4 my-8">
        {isPositionsLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <Table columns={columns} data={positions}>
            {positions &&
              positions.map((item, index) => {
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
