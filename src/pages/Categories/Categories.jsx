import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import ImageModal from "../../components/ImageModal";
import Input from "../../components/Input";
import InputFile from "../../components/InputFile";
import PageHeader from "../../components/PageHeader";
import Table from "../../components/Table";
import {
    useCategories,
    useCreateCategory,
    useDeleteCategory,
} from "../../services/categoriesServices";
import { categorySchema } from "../../validationSchema/categorySchema";
import { queryClient } from "../../lib/QueryClient";

export default function Categories() {
  const [selectedImages, setSelectedImages] = useState([]);
  const [showImageModal, setShowImageModal] = useState(false);
  const [files, setFiles] = useState([]);

  // React Query hooks
  const { data: categories = [], isLoading: isCategoriesLoading } =
    useCategories();
  const { mutate: createCategory, isPending: isCreating } =
    useCreateCategory();
  const { mutate: deleteCategory, isPending: isDeleting } =
    useDeleteCategory();

  // Form setup
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(categorySchema),
  });

  // Handle file input change
  const handleFileChange = (e) => {
    const newFiles = Array.from(e.target.files);
    setFiles((prevFiles) => [...prevFiles, ...newFiles]);
  };

  // Remove file from list
  const removeFile = (index) => {
    setFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
  };

  // Handle form submission
  const onSubmit = (data) => {
    if (files.length === 0) {
      toast.error("يجب اختيار صورة واحدة على الأقل");
      return;
    }

    const formData = new FormData();
    formData.append("name", data.name);

    files.forEach((file) => {
      formData.append("img", file);
    });

    createCategory(formData, {
      onSuccess: (res) => {
        toast.success("تمت إضافة الفئة بنجاح");
        reset();
        setFiles([]);
        queryClient.invalidateQueries({ queryKey: ["categories"] })
      },
      onError: (error) => {
        const errorMsg = error.msg || error.message || "حدث خطأ أثناء الإضافة";
        toast.error(errorMsg);
      },
    });
  };

  // Handle category deletion
  const handleDelete = (category) => {
    if (
      window.confirm("هل أنت متأكد من رغبتك في حذف هذه الفئة؟")
    ) {
      deleteCategory(category._id, {
        onSuccess: () => {
          toast.success("تم حذف الفئة بنجاح");
          queryClient.invalidateQueries({ queryKey: ["categories"] })
        },
        onError: (error) => {
          const errorMsg = error.message || "حدث خطأ أثناء الحذف";
          toast.error(errorMsg);
        },
      });
    }
  };

  // Handle image modal open
  const handleOpenImageModal = (images) => {
    setSelectedImages(images);
    setShowImageModal(true);
  };

  // Prepare table columns
  const columns = [
    { key: "index", header: "#" },
    { key: "name", header: "الاسم" },
     { key: "img", header: "" },
    { key: "actions", header: "" },
  ];


  return (
    <div className="">
      {/* Add Category Form Section */}
          <div className="">
            <PageHeader title="إضافة فئة جديدة" />
        
            <div className="gray-box">
                <form onSubmit={handleSubmit(onSubmit)}>
              {/* Name Input */}
              <Input
                label="اسم الفئة :"
                type="text"
                placeholder="أدخل اسم الفئة"
                icon={<i className="fa-solid fa-tag"></i>}
                error={errors.name?.message}
                {...register("name")}
              />

              {/* File Input */}
                <div className="mb-4">
                    
                     <InputFile
        label="الصور :"
        name="images"
        multiple
        accept="image/*"
        onChange={handleFileChange}
      />

                {/* Display selected files */}
                {files.length > 0 && (
                  <div className="mt-3">
                   {/* <p className="text-sm font-medium mb-2">الملفات المختارة:</p>*/}
                    <div className="space-y-2">
                      {files.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-gray-100 p-2 rounded"
                        >
                          <span className="text-sm text-gray-700">
                            {file.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <i className="fa-solid fa-trash"></i>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {errors.img && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.img.message}
                  </p>
                )}
              </div>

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

      {/* Categories Table Section */}
      <div className="clients-table p-4 my-8">
        

        {isCategoriesLoading ? (
          <div className="text-center py-4">
            <i className="fa-solid fa-spinner fa-spin"></i> جاري التحميل...
          </div>
        ) : (
          <Table
            columns={columns}
            data={categories}
          >
            {categories &&
              categories.map((item, index) => {
                
                return (
                  <tr key={item.id}>
                    <td>{index + 1}</td>
                    <td>{item.name || "-"}</td>
                    <td>
                        <a
                                onClick={() => handleOpenImageModal(item.img || [])}
                                className=" text-blue-500 hover:text-blue-600"
                            >
                                <i className="fa-solid fa-image"></i> الصور
                            </a>
                    </td>
                        <td>
                            
                            <button
                                onClick={() => handleDelete({ _id: item._id })}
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

      {/* Image Modal */}
      <ImageModal
        images={selectedImages}
        show={showImageModal}
        onHide={() => setShowImageModal(false)}
        title="صور الفئة"
      />
    </div>
  );
}
