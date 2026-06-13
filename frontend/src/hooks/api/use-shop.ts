import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { DeliveryZone, Shop, ShopSettings, ShopWithRole } from "@/types/domain";

export function useMyShops(enabled = true) {
  return useQuery({
    queryKey: ["shops", "mine"],
    queryFn: async () => (await api.get<ShopWithRole[]>("/shops/mine")).data,
    enabled,
  });
}

export function useCreateShop() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      slug: string;
      city: string;
      phone: string;
      logo_url?: string | null;
      delivery_zones: DeliveryZone[];
      subscription_plan: string;
    }) => (await api.post<Shop>("/shops/onboarding", payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", "mine"] });
    },
  });
}

export function useUpdateShop(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      name: string;
      city: string;
      phone: string;
      logo_url?: string | null;
      delivery_zones: DeliveryZone[];
    }) => (await api.patch<Shop>(`/shops/${shopId}`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", "mine"] });
    },
  });
}

export function useShopSettings(shopId: string, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "settings"],
    queryFn: async () => (await api.get<ShopSettings>(`/shops/${shopId}/settings`)).data,
    enabled: enabled && !!shopId,
  });
}

export function useUpdateShopSettings(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      telegram_chat_id?: string | null;
      support_phone?: string | null;
      support_url?: string | null;
      telegram_handle?: string | null;
      delivery_fee: number;
      currency: string;
      checkout_enabled: boolean;
      hero_title?: string | null;
      hero_subtitle?: string | null;
    }) => (await api.put<ShopSettings>(`/shops/${shopId}/settings`, payload)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "settings"] });
    },
  });
}
