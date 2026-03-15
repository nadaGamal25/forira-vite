import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all reviews
async function getReviewsApi() {
  try {
    const { data } = await axiosInstance.get("/review-app");
    return data.data.review || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Create review
async function createReviewApi(formData) {
  try {
    const { data } = await axiosInstance.post("/review-app", formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Update review
async function updateReviewApi({ id, formData }) {
  try {
    const { data } = await axiosInstance.put(`/review-app/${id}`, formData);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Delete review
async function deleteReviewApi(reviewId) {
  try {
    const { data } = await axiosInstance.delete(`/review-app/${reviewId}`);
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useReviews() {
  return useQuery({
    queryKey: ["reviews"],
    queryFn: getReviewsApi,
  });
}

export function useCreateReview() {
  return useMutation({
    mutationFn: createReviewApi,
  });
}

export function useUpdateReview() {
  return useMutation({
    mutationFn: updateReviewApi,
  });
}

export function useDeleteReview() {
  return useMutation({
    mutationFn: deleteReviewApi,
  });
}
