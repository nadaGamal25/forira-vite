import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all categories
async function getCategoriesApi() {
  try {
    const { data } = await axiosInstance.get("/category");
    return data.data.categories || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Create category
async function createCategoryApi(formData) {
  try {
    const { data } = await axiosInstance.post("/category", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete category
async function deleteCategoryApi(categoryId) {
  try {
    const { data } = await axiosInstance.delete(`/category/${categoryId}`, {
      headers: {
        token: localStorage.getItem("token"),
      },
    });
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategoriesApi,
  });
}

export function useCreateCategory() {
  return useMutation({
    mutationFn: createCategoryApi,
  });
}

export function useDeleteCategory() {
  return useMutation({
    mutationFn: deleteCategoryApi,
  });
}
