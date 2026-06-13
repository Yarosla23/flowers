"use server";

import { revalidatePath } from "next/cache";

import { requireShopMembership } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const allowedStatuses = ["pending", "confirmed", "in_delivery", "completed", "cancelled"] as const;
type OrderStatus = (typeof allowedStatuses)[number];

export async function updateOrderStatusAction(orderId: string, status: OrderStatus) {
  const membership = await requireShopMembership();

  if (!allowedStatuses.includes(status)) {
    return { error: "Некорректный статус заказа." };
  }

  try {
    await prisma.order.updateMany({
      where: { id: orderId, shopId: membership.shopId },
      data: { status },
    });
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Не удалось обновить статус." };
  }

  revalidatePath("/dashboard/orders");
  revalidatePath("/dashboard");

  return { success: "Статус заказа обновлён." };
}
