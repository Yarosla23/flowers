import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { AdminShop } from "@/types/domain";

export function useAdminShops(enabled = true) {
  return useQuery({
    queryKey: ["admin", "shops"],
    queryFn: async () => (await api.get<AdminShop[]>("/admin/shops")).data,
    enabled,
  });
}

export function useUpdateShopSuspension() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ shopId, suspend }: { shopId: string; suspend: boolean }) =>
      (await api.patch<AdminShop>(`/admin/shops/${shopId}/suspension`, { suspend })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "shops"] });
    },
  });
}
