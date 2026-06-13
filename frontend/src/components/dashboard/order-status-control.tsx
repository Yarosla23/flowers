import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useUpdateOrderStatus } from "@/hooks/api/use-orders";
import type { OrderStatus } from "@/types/domain";

const statusOptions: Array<{ value: OrderStatus; label: string }> = [
  { value: "pending", label: "Ожидает" },
  { value: "confirmed", label: "Подтверждён" },
  { value: "in_delivery", label: "В доставке" },
  { value: "completed", label: "Завершён" },
  { value: "cancelled", label: "Отменён" },
];

export function OrderStatusControl({
  shopId,
  orderId,
  status,
}: {
  shopId: string;
  orderId: string;
  status: OrderStatus;
}) {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>(status);
  const [confirmedStatus, setConfirmedStatus] = useState<OrderStatus>(status);
  const mutation = useUpdateOrderStatus(shopId);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <select
        value={selectedStatus}
        disabled={mutation.isPending}
        onChange={(event) => {
          const nextStatus = event.target.value as OrderStatus;
          setSelectedStatus(nextStatus);

          mutation.mutate(
            { orderId, status: nextStatus },
            {
              onError: () => {
                setSelectedStatus(confirmedStatus);
                toast.error("Не удалось обновить статус заказа.");
              },
              onSuccess: () => {
                setConfirmedStatus(nextStatus);
                toast.success("Статус заказа обновлён.");
              },
            },
          );
        }}
        className="h-10 w-full rounded-xl border border-border bg-white px-3 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-ring sm:min-w-[170px] sm:w-auto"
      >
        {statusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {mutation.isPending ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
    </div>
  );
}
