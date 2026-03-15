import { useMutation, useQuery } from "@tanstack/react-query";
import axiosInstance from "./axiosInstance";

// Get all user wallets
async function getUsersWalletApi() {
  try {
    const { data } = await axiosInstance.get("/admin/get-users-numberOfOrders");
    return data.data.users || [];
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Update user wallet
async function updateUserWalletApi({ userId, walletAmount }) {
  try {
    const { data } = await axiosInstance.put(`/admin/update-wallet/${userId}`, {
      wallet: walletAmount,
    });
    return data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
}

// Hooks
export function useUsersWallet() {
  return useQuery({
    queryKey: ["users-wallet"],
    queryFn: getUsersWalletApi,
  });
}

export function useUpdateUserWallet() {
  return useMutation({
    mutationFn: updateUserWalletApi,
  });
}
