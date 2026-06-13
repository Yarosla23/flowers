import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { Subscription } from "@/types/domain";

export function useSubscription(shopId: string, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "billing", "subscription"],
    queryFn: async () =>
      (await api.get<Subscription>(`/shops/${shopId}/billing/subscription`)).data,
    enabled: enabled && !!shopId,
  });
}

export function useBillingCheckout(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { plan: string }) =>
      (
        await api.post<{ status: string; redirect_url: string | null }>(
          `/shops/${shopId}/billing/checkout`,
          payload,
        )
      ).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "billing", "subscription"] });
    },
  });
}
