import { useMutation } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

async function loginApi(formData) {
  try {
    const { data } = await axiosInstance.post("/auth/signin", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}
export function useLogin() {
  return useMutation({
    mutationFn: loginApi,
  });
}