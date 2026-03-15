import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1, // retry once on failure
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 min cache
    },
  },
});
