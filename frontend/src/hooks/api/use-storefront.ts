import { useMutation, useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { StorefrontData, StorefrontProduct } from "@/types/domain";

export function useShopStorefront(shopSlug: string, enabled = true) {
  return useQuery({
    queryKey: ["storefront", shopSlug],
    queryFn: async () => (await api.get<StorefrontData>(`/storefront/${shopSlug}`)).data,
    enabled: enabled && !!shopSlug,
  });
}

export function useShopProduct(shopSlug: string, productSlug: string, enabled = true) {
  return useQuery({
    queryKey: ["storefront", shopSlug, "products", productSlug],
    queryFn: async () =>
      (
        await api.get<Omit<StorefrontProduct, "category_id">>(
          `/storefront/${shopSlug}/products/${productSlug}`,
        )
      ).data,
    enabled: enabled && !!shopSlug && !!productSlug,
  });
}

export function useCheckout() {
  return useMutation({
    mutationFn: async (payload: {
      shop_slug: string;
      customer_name: string;
      phone: string;
      delivery_address: string;
      note?: string;
      delivery_at?: string;
      items: { product_id: string; quantity: number }[];
    }) =>
      (
        await api.post<{ order_id: string; order_number: number }>(
          "/storefront/checkout",
          payload,
        )
      ).data,
  });
}
