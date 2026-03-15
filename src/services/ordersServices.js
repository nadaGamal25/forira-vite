import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get paginated orders
async function getOrdersApi({ page = 1, limit = 30, filters = {} }) {
  try {
    const params = {
      page,
      limit,
      ...filters,
    };
    const { data } = await axiosInstance.get("/admin/get-orders", {
      params,
    });
    return {
      orders: data.data.orders || [],
      currentPage: data.data.page || page,
      totalPages: data.data.totalPages || 1,
      totalCount: data.data.totalCount || 0,
    };
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Get orders with query hook
export function useOrders(page = 1, limit = 30, filters = {}) {
  return useQuery({
    queryKey: ["orders", page, limit, filters],
    queryFn: () => getOrdersApi({ page, limit, filters }),
  });
}

// Update order (edit)
async function updateOrderApi({ orderId, formData }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/update-order/${orderId}`,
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

export function useUpdateOrder() {
  return useMutation({
    mutationFn: updateOrderApi,
  });
}

// Cancel order
async function cancelOrderApi(orderId) {
  try {
    const { data } = await axiosInstance.put(
      `/order/cancel-order/${orderId}`,
      {}
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

export function useCancelOrder() {
  return useMutation({
    mutationFn: cancelOrderApi,
  });
}

// Delete order
async function deleteOrderApi(orderId) {
  try {
    const { data } = await axiosInstance.delete(`/admin/delete-order/${orderId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

export function useDeleteOrder() {
  return useMutation({
    mutationFn: deleteOrderApi,
  });
}

// End order
async function endOrderApi(orderId) {
  try {
    const { data } = await axiosInstance.put(
      `/order/recieve-order/${orderId}`,
      {}
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

export function useEndOrder() {
  return useMutation({
    mutationFn: endOrderApi,
  });
}

// Get offers by order ID
async function getOffersByOrderIdApi(orderId) {
  try {
    const { data } = await axiosInstance.get(`/offer/by-orderid/${orderId}`);
    return data.data.offers || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

export function useGetOffers() {
  return useMutation({
    mutationFn: getOffersByOrderIdApi,
  });
}
