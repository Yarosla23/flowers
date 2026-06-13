import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { Product } from "@/types/domain";

export type ProductPayload = {
  title: string;
  description: string;
  short_description: string;
  size_label?: string | null;
  is_food: boolean;
  weight_grams?: number | null;
  price: number;
  old_price?: number | null;
  image_url?: string | null;
  gallery: string[];
  stock_status: string;
  featured: boolean;
  category_id?: string | null;
  is_active: boolean;
};

export function useProducts(shopId: string, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "products"],
    queryFn: async () => (await api.get<Product[]>(`/shops/${shopId}/products`)).data,
    enabled: enabled && !!shopId,
  });
}

export function useCreateProduct(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: ProductPayload) =>
      (await api.post<Product>(`/shops/${shopId}/products`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "products"] });
    },
  });
}

export function useUpdateProduct(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ productId, ...payload }: ProductPayload & { productId: string }) =>
      (await api.patch<Product>(`/shops/${shopId}/products/${productId}`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "products"] });
    },
  });
}

export function useDeleteProduct(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (productId: string) => {
      await api.delete(`/shops/${shopId}/products/${productId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "products"] });
    },
  });
}
