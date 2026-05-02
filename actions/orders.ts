"use server";

import { revalidatePath } from "next/cache";

import { requireShopMembership } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Order } from "@/types/domain";

const allowedStatuses: Array<Order["status"]> = [
  "pending",
  "confirmed",
  "in_delivery",
  "completed",
  "cancelled",
];

export async function updateOrderStatusAction(orderId: string, status: Order["status"]) {
  const membership = await requireShopMembership();

  if (!allowedStatuses.includes(status)) {
    return { error: "Некорректный статус заказа." };
  }

  const supabase = await getSupabaseServerClient();
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId)
    .eq("shop_id", membership.shop_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard");

  return { success: "Статус заказа обновлён." };
}
