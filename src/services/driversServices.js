import { useMutation, useQuery } from '@tanstack/react-query';
import axiosInstance from './axiosInstance';

// Get all drivers with pagination and filters
async function getDriversApi(page = 1, limit = 10, filters = {}) {
  try {
    const params = {
      page,
      limit,
      ...filters,
    };
    const { data } = await axiosInstance.get('/admin/get-drivers-pag', {
      params,
    });
    return {
      users: data.data.users || [],
      page: data.data.page || 1,
      totalPages: data.data.totalPages || 1,
    };
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Get driver details
async function getDriverDetailsApi(driverId) {
  try {
    const { data } = await axiosInstance.get(`/auth/get-account/${driverId}`);
    return data.data?.user || null;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Get driver offers
async function getDriverOffersApi(driverId) {
  try {
    const { data } = await axiosInstance.get(`/offer/by-userid/${driverId}`);
    return data.data.offers || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}
async function deleteOfferApi(offerId) {
  try {
    const { data } = await axiosInstance.delete(
      `/offer/delete-offer/${offerId}`
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Get driver reviews
async function getDriverReviewsApi(driverId) {
  try {
    const { data } = await axiosInstance.get(`/review/by-driverid/${driverId}`);
    return data.data.review || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}
async function deleteReviewApi(reviewId) {
  try {
    const { data } = await axiosInstance.delete(
      `/review/${reviewId}`
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}
// Update driver
async function updateDriverApi({ driverId, formData }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/update-user/${driverId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Confirm driver
async function confirmDriverApi({ driverId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/confirm-user/${driverId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Validate/Invalid driver
async function validDriverApi({ driverId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/invalid-user/${driverId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Block/Unblock driver
async function blockDriverApi({ driverId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/block-user/${driverId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Highlight/Unhighlight driver
async function highlightDriverApi({ driverId, value }) {
  try {
    const { data } = await axiosInstance.put(
      `/admin/highlight-user/${driverId}`,
      { value }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete driver
async function deleteDriverApi(driverId) {
  try {
    const { data } = await axiosInstance.delete(
      `/admin/delete-user/${driverId}`
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Send notification to driver
async function sendDriverNotificationApi({ driverId, title, body }) {
  try {
    const { data } = await axiosInstance.post(
      `/notifications/to-user/${driverId}`,
      { title, body }
    );
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useDrivers(page = 1, limit = 10, filters = {}) {
  return useQuery({
    queryKey: ['drivers', page, limit, filters],
    queryFn: () => getDriversApi(page, limit, filters),
  });
}

export function useDriverDetails(driverId) {
  return useQuery({
    queryKey: ['driver-details', driverId],
    queryFn: () => getDriverDetailsApi(driverId),
    enabled: !!driverId,
  });
}

export function useDriverOffers(driverId) {
  return useQuery({
    queryKey: ['driver-offers', driverId],
    queryFn: () => getDriverOffersApi(driverId),
    enabled: !!driverId,
  });
}

export function useDriverReviews(driverId) {
  return useQuery({
    queryKey: ['driver-reviews', driverId],
    queryFn: () => getDriverReviewsApi(driverId),
    enabled: !!driverId,
  });
}

export function useUpdateDriver() {
  return useMutation({
    mutationFn: updateDriverApi,
  });
}

export function useConfirmDriver() {
  return useMutation({
    mutationFn: confirmDriverApi,
  });
}

export function useValidDriver() {
  return useMutation({
    mutationFn: validDriverApi,
  });
}

export function useBlockDriver() {
  return useMutation({
    mutationFn: blockDriverApi,
  });
}

export function useHighlightDriver() {
  return useMutation({
    mutationFn: highlightDriverApi,
  });
}

export function useDeleteDriver() {
  return useMutation({
    mutationFn: deleteDriverApi,
  });
}

export function useSendDriverNotification() {
  return useMutation({
    mutationFn: sendDriverNotificationApi,
  });
}


export function useDeleteOffer() {
  return useMutation({
    mutationFn: deleteOfferApi,
  });
}

export function useDeleteReview() {
  return useMutation({
    mutationFn: deleteReviewApi,
  });
}