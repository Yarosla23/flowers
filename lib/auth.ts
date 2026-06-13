import { redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/auth";
import { hasFullAccessOverride } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import type { Profile, ShopUser, Shop, ShopWithSettings } from "@/types/domain";

export const getCurrentUser = cache(async function getCurrentUser() {
  const session = await auth();
  return session?.user ?? null;
});

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export const getCurrentProfile = cache(async function getCurrentProfile(
  userId?: string,
): Promise<Profile | null> {
  const user = userId ? { id: userId } : await getCurrentUser();

  if (!user) {
    return null;
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      image: true,
      isSuperAdmin: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return dbUser;
});

export const getCurrentShopMembership = cache(async function getCurrentShopMembership(
  userId?: string,
): Promise<
  | (ShopUser & {
      shop: ShopWithSettings;
    })
  | null
> {
  const user = userId ? { id: userId } : await getCurrentUser();

  if (!user) {
    return null;
  }

  const membership = await prisma.shopUser.findFirst({
    where: { userId: user.id },
    orderBy: { createdAt: "asc" },
    include: {
      shop: {
        include: {
          settings: true,
          subscription: true,
        },
      },
    },
  });

  if (!membership) {
    return null;
  }

  return membership as ShopUser & { shop: ShopWithSettings };
});

export async function requireShopMembership() {
  const user = await requireUser();
  const membership = await getCurrentShopMembership(user.id);

  if (!membership) {
    redirect("/dashboard/onboarding");
  }

  return membership;
}

export async function requireSuperAdmin() {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);

  if (!profile?.isSuperAdmin && !hasFullAccessOverride(user.email)) {
    redirect("/dashboard");
  }

  return (
    profile ?? {
      id: user.id,
      name: null,
      image: null,
      isSuperAdmin: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    }
  );
}
