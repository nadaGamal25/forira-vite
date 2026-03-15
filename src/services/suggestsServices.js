import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all suggests
async function getSuggestsApi() {
  try {
    const { data } = await axiosInstance.get("/suggest");
    return data.data.msg || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete suggest
async function deleteSuggestApi(suggestId) {
  try {
    const { data } = await axiosInstance.delete(`/suggest/${suggestId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useSuggests() {
  return useQuery({
    queryKey: ["suggests"],
    queryFn: getSuggestsApi,
  });
}

export function useDeleteSuggest() {
  return useMutation({
    mutationFn: deleteSuggestApi,
  });
}
