import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all positions
async function getPositionsApi() {
  try {
    const { data } = await axiosInstance.get("/position");
    return data.data.positions || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Create position
async function createPositionApi(formData) {
  try {
    const { data } = await axiosInstance.post("/position", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete position
async function deletePositionApi(positionId) {
  try {
    const { data } = await axiosInstance.delete(`/position/${positionId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function usePositions() {
  return useQuery({
    queryKey: ["positions"],
    queryFn: getPositionsApi,
  });
}

export function useCreatePosition() {
  return useMutation({
    mutationFn: createPositionApi,
  });
}

export function useDeletePosition() {
  return useMutation({
    mutationFn: deletePositionApi,
  });
}
