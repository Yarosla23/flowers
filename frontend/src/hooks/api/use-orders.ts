import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { Order, OrderStatus } from "@/types/domain";

export function useOrders(shopId: string, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "orders"],
    queryFn: async () => (await api.get<Order[]>(`/shops/${shopId}/orders`)).data,
    enabled: enabled && !!shopId,
  });
}

export function useUpdateOrderStatus(shopId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, status }: { orderId: string; status: OrderStatus }) =>
      (await api.patch(`/shops/${shopId}/orders/${orderId}/status`, { status })).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "orders"] });
      queryClient.invalidateQueries({ queryKey: ["shops", shopId, "dashboard"] });
    },
  });
}
