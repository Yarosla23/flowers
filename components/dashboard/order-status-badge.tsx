import { Badge } from "@/components/ui/badge";
import type { Order } from "@/types/domain";

const variantMap: Record<Order["status"], "default" | "success" | "destructive" | "outline"> = {
  pending: "outline",
  confirmed: "default",
  in_delivery: "default",
  completed: "success",
  cancelled: "destructive",
};

export function OrderStatusBadge({ status }: { status: Order["status"] }) {
  const labels: Record<Order["status"], string> = {
    pending: "Ожидает",
    confirmed: "Подтверждён",
    in_delivery: "В доставке",
    completed: "Завершён",
    cancelled: "Отменён",
  };

  return <Badge variant={variantMap[status]}>{labels[status]}</Badge>;
}
