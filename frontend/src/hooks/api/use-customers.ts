import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { CustomerDetail, CustomerList } from "@/types/domain";

export function useCustomers(shopId: string, page = 1, limit = 50, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "customers", page, limit],
    queryFn: async () =>
      (
        await api.get<CustomerList>(`/shops/${shopId}/customers`, {
          params: { page, limit },
        })
      ).data,
    enabled: enabled && !!shopId,
  });
}

export function useCustomer(shopId: string, customerId: string, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "customers", customerId],
    queryFn: async () =>
      (await api.get<CustomerDetail>(`/shops/${shopId}/customers/${customerId}`)).data,
    enabled: enabled && !!shopId && !!customerId,
  });
}
