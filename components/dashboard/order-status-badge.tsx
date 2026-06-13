import { Badge } from "@/components/ui/badge";
import type { OrderStatus } from "@/types/domain";

const variantMap: Record<OrderStatus, "default" | "success" | "destructive" | "outline"> = {
  pending: "outline",
  confirmed: "default",
  in_delivery: "default",
  completed: "success",
  cancelled: "destructive",
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const labels: Record<OrderStatus, string> = {
    pending: "Ожидает",
    confirmed: "Подтверждён",
    in_delivery: "В доставке",
    completed: "Завершён",
    cancelled: "Отменён",
  };

  return <Badge variant={variantMap[status]}>{labels[status]}</Badge>;
}
