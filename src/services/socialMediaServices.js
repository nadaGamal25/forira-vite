import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all social media
async function getSocialmediaApi() {
  try {
    const { data } = await axiosInstance.get("/social");
    return data.data.social || {};
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Create social media
async function createSocialmediaApi(formData) {
  try {
    const { data } = await axiosInstance.post("/social", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Update social media
async function updateSocialmediaApi({ id, formData }) {
  try {
    const { data } = await axiosInstance.put(`/social/${id}`, formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete social media
async function deleteSocialmediaApi(socialmediaId) {
  try {
    const { data } = await axiosInstance.delete(`/social/${socialmediaId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useSocialmedia() {
  return useQuery({
    queryKey: ["socialmedia"],
    queryFn: getSocialmediaApi,
  });
}

export function useCreateSocialmedia() {
  return useMutation({
    mutationFn: createSocialmediaApi,
  });
}

export function useUpdateSocialmedia() {
  return useMutation({
    mutationFn: updateSocialmediaApi,
  });
}

export function useDeleteSocialmedia() {
  return useMutation({
    mutationFn: deleteSocialmediaApi,
  });
}
