import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all about us
async function getAboutusApi() {
  try {
    const { data } = await axiosInstance.get("/about");
    return data.data || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Create about us
async function createAboutusApi(formData) {
  try {
    const { data } = await axiosInstance.post("/about", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Update about us
async function updateAboutusApi({ id, formData }) {
  try {
    const { data } = await axiosInstance.put(`/about/${id}`, formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete about us
async function deleteAboutusApi(aboutusId) {
  try {
    const { data } = await axiosInstance.delete(`/about/${aboutusId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useAboutus() {
  return useQuery({
    queryKey: ["aboutus"],
    queryFn: getAboutusApi,
  });
}

export function useCreateAboutus() {
  return useMutation({
    mutationFn: createAboutusApi,
  });
}

export function useUpdateAboutus() {
  return useMutation({
    mutationFn: updateAboutusApi,
  });
}

export function useDeleteAboutus() {
  return useMutation({
    mutationFn: deleteAboutusApi,
  });
}
