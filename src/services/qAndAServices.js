import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all Q&A
async function getQandaApi() {
  try {
    const { data } = await axiosInstance.get("/question");
    return data.data.data || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Create Q&A
async function createQandaApi(formData) {
  try {
    const { data } = await axiosInstance.post("/question", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Update Q&A
async function updateQandaApi({ id, formData }) {
  try {
    const { data } = await axiosInstance.put(`/question/${id}`, formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete Q&A
async function deleteQandaApi(qandaId) {
  try {
    const { data } = await axiosInstance.delete(`/question/${qandaId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useQanda() {
  return useQuery({
    queryKey: ["qanda"],
    queryFn: getQandaApi,
  });
}

export function useCreateQanda() {
  return useMutation({
    mutationFn: createQandaApi,
  });
}

export function useUpdateQanda() {
  return useMutation({
    mutationFn: updateQandaApi,
  });
}

export function useDeleteQanda() {
  return useMutation({
    mutationFn: deleteQandaApi,
  });
}
