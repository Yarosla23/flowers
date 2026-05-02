import { redirect } from "next/navigation";

import { hasFullAccessOverride } from "@/lib/access";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile, Shop, ShopUser } from "@/types/domain";

export async function getCurrentUser() {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}

export async function getCurrentProfile(userId?: string): Promise<Profile | null> {
  const user = userId ? { id: userId } : await getCurrentUser();

  if (!user) {
    return null;
  }

  const supabase = await getSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return data;
}

export async function getCurrentShopMembership(userId?: string): Promise<
  (ShopUser & {
    shops: Shop;
  }) | null
> {
  const user = userId ? { id: userId } : await getCurrentUser();

  if (!user) {
    return null;
  }

  const supabase = await getSupabaseServerClient();
  const { data } = await supabase
    .from("shop_users")
    .select("*, shops(*)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return data as (ShopUser & { shops: Shop }) | null;
}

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

  if (!profile?.is_super_admin && !hasFullAccessOverride(user.email)) {
    redirect("/dashboard");
  }

  return (
    profile ?? {
      id: user.id,
      full_name: null,
      avatar_url: null,
      is_super_admin: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }
  );
}
