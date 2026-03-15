import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all contacts
async function getContactsApi() {
  try {
    const { data } = await axiosInstance.get("/contactus");
    return data.data.msg || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete contact
async function deleteContactApi(contactId) {
  try {
    const { data } = await axiosInstance.delete(`/contactus/${contactId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useContacts() {
  return useQuery({
    queryKey: ["contacts"],
    queryFn: getContactsApi,
  });
}

export function useDeleteContact() {
  return useMutation({
    mutationFn: deleteContactApi,
  });
}
