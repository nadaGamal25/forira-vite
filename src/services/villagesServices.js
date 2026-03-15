import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all villages
async function getVillagesApi() {
  try {
    const { data } = await axiosInstance.get("/village");
    return data.data.village || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Create village
async function createVillageApi(formData) {
  try {
    const { data } = await axiosInstance.post("/village", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete village
async function deleteVillageApi(villageId) {
  try {
    const { data } = await axiosInstance.delete(`/village/${villageId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useVillages() {
  return useQuery({
    queryKey: ["villages"],
    queryFn: getVillagesApi,
  });
}

export function useCreateVillage() {
  return useMutation({
    mutationFn: createVillageApi,
  });
}

export function useDeleteVillage() {
  return useMutation({
    mutationFn: deleteVillageApi,
  });
}
