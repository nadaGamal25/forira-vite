import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";


// Create user (signup)
async function createUserApi(formData) {
  try {
    const { data } = await axiosInstance.post("/auth/signup", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

export function useCreateUser() {
  return useMutation({
    mutationFn: createUserApi,
  });
}

// Get paginated clients
async function getClientsApi({ page = 1, limit = 10, filters = {} }) {
  try {
    const params = {
      page,
      limit,
      ...filters,
    };
    const { data } = await axiosInstance.get("/admin/get-clients-pag", {
      params,
    });
    return {
      users: data.data.users || [],
      currentPage: data.data.page || page,
      totalPages: data.data.totalPages || 1,
      totalCount: data.data.totalCount || 0,
    };
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Update user (edit)
async function updateClientApi({ userId, formData }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/update-user/${userId}`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete client
async function deleteClientApi(clientId) {
  try {
    const { data } = await axiosInstance.delete(`/admin/delete-user/${clientId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Confirm user (verify)
async function confirmUserApi({ userId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/confirm-user/${userId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Validate/Invalid user (enable/disable)
async function validUserApi({ userId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/invalid-user/${userId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Block/Unblock user
async function blockUserApi({ userId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/block-user/${userId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Highlight user
async function highlightUserApi({ userId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/highlight-user/${userId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Send notification to user
async function sendNotificationApi({ userId, title, body }) {
  try {
    const { data } = await axiosInstance.post(
      `/notifications/to-user/${userId}`,
      { title, body }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useClients(page = 1, limit = 10, filters = {}) {
  return useQuery({
    queryKey: ["clients", page, limit, filters],
    queryFn: () => getClientsApi({ page, limit, filters }),
  });
}

export function useUpdateClient() {
  return useMutation({
    mutationFn: updateClientApi,
  });
}

export function useDeleteClient() {
  return useMutation({
    mutationFn: deleteClientApi,
  });
}

export function useConfirmUser() {
  return useMutation({
    mutationFn: confirmUserApi,
  });
}

export function useValidUser() {
  return useMutation({
    mutationFn: validUserApi,
  });
}

export function useBlockUser() {
  return useMutation({
    mutationFn: blockUserApi,
  });
}

export function useHighlightUser() {
  return useMutation({
    mutationFn: highlightUserApi,
  });
}

export function useSendNotification() {
  return useMutation({
    mutationFn: sendNotificationApi,
  });
}
