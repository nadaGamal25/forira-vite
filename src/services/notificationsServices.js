import { useMutation } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

async function sendToClientsApi(formData) {
  const { data } = await axiosInstance.post(
    "/notifications/to-clients",
    formData
  );
  return data;
}

async function sendToDriversApi(formData) {
  const { data } = await axiosInstance.post(
    "/notifications/to-drivers",
    formData
  );
  return data;
}

export function useSendToClients() {
  return useMutation({
    mutationFn: sendToClientsApi,
  });
}

export function useSendToDrivers() {
  return useMutation({
    mutationFn: sendToDriversApi,
  });
}