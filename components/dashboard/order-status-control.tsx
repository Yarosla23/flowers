"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { updateOrderStatusAction } from "@/actions/orders";
import type { Order } from "@/types/domain";

const statusOptions: Array<{ value: Order["status"]; label: string }> = [
  { value: "pending", label: "Ожидает" },
  { value: "confirmed", label: "Подтверждён" },
  { value: "in_delivery", label: "В доставке" },
  { value: "completed", label: "Завершён" },
  { value: "cancelled", label: "Отменён" },
];

export function OrderStatusControl({
  orderId,
  status,
}: {
  orderId: string;
  status: Order["status"];
}) {
  const [selectedStatus, setSelectedStatus] = useState<Order["status"]>(status);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-3">
      <select
        value={selectedStatus}
        disabled={isPending}
        onChange={(event) => {
          const nextStatus = event.target.value as Order["status"];
          setSelectedStatus(nextStatus);

          startTransition(async () => {
            const result = await updateOrderStatusAction(orderId, nextStatus);

            if (result.error) {
              setSelectedStatus(status);
              toast.error(result.error);
              return;
            }

            toast.success("Статус заказа обновлён.");
          });
        }}
        className="h-10 min-w-[170px] rounded-xl border border-border bg-white px-3 text-sm shadow-sm"
      >
        {statusOptions.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {isPending ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
    </div>
  );
}
