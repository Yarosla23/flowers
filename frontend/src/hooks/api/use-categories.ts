import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { Category } from "@/types/domain";

export function useCategories(shopId: string, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "categories"],
    queryFn: async () => (await api.get<Category[]>(`/shops/${shopId}/categories`)).data,
    enabled: enabled && !!shopId,
  });
}

export function useCreateCategory(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      title: string;
      description?: string | null;
      sort_order: number;
      is_active: boolean;
    }) => (await api.post<Category>(`/shops/${shopId}/categories`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "categories"] });
    },
  });
}

export function useUpdateCategory(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      categoryId,
      ...payload
    }: {
      categoryId: string;
      title: string;
      description?: string | null;
      sort_order: number;
      is_active: boolean;
    }) => (await api.patch<Category>(`/shops/${shopId}/categories/${categoryId}`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "categories"] });
    },
  });
}

export function useDeleteCategory(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (categoryId: string) => {
      await api.delete(`/shops/${shopId}/categories/${categoryId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "categories"] });
    },
  });
}
