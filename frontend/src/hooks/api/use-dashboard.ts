import { useQuery } from "@tanstack/react-query";

import { api } from "@/lib/api";
import type { DashboardMetrics, DashboardOrderAnalytics } from "@/types/domain";

export function useDashboardMetrics(shopId: string, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "dashboard", "metrics"],
    queryFn: async () =>
      (await api.get<DashboardMetrics>(`/shops/${shopId}/dashboard/metrics`)).data,
    enabled: enabled && !!shopId,
  });
}

export function useDashboardAnalytics(shopId: string, periodDays = 14, enabled = true) {
  return useQuery({
    queryKey: ["shops", shopId, "dashboard", "analytics", periodDays],
    queryFn: async () =>
      (
        await api.get<DashboardOrderAnalytics>(`/shops/${shopId}/dashboard/analytics`, {
          params: { period_days: periodDays },
        })
      ).data,
    enabled: enabled && !!shopId,
  });
}
