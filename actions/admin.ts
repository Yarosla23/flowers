"use server";

import { revalidatePath } from "next/cache";

import { requireSuperAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function toggleShopSuspensionAction(formData: FormData) {
  await requireSuperAdmin();

  const shopId = formData.get("shopId");
  const shouldActivate = formData.get("shouldActivate") === "true";

  if (typeof shopId !== "string") return;

  await prisma.shop.update({
    where: { id: shopId },
    data: {
      isActive: shouldActivate,
      suspendedAt: shouldActivate ? null : new Date(),
    },
  });

  revalidatePath("/dashboard/admin");
}
