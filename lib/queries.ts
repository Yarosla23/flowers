import { cache } from "react";

import { getSupabaseServerClient } from "@/lib/supabase/server";
import type {
  Category,
  OrderWithRelations,
  ProductWithCategory,
  ShopWithSettings,
} from "@/types/domain";

export const getDashboardContext = cache(async () => {
  const supabase = await getSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: membership } = await supabase
    .from("shop_users")
    .select("shop_id, role, shops(*, shop_settings(*), subscriptions(*))")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  return membership as
    | {
        shop_id: string;
        role: string;
        shops: ShopWithSettings;
      }
    | null;
});

export async function getDashboardMetrics(shopId: string) {
  const supabase = await getSupabaseServerClient();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    { count: ordersCount },
    { data: orders },
    { count: productsCount },
    { data: customers },
  ] = await Promise.all([
      supabase.from("orders").select("*", { count: "exact", head: true }).eq("shop_id", shopId),
      supabase
        .from("orders")
        .select("total, created_at")
        .eq("shop_id", shopId)
        .order("created_at", { ascending: false })
        .limit(30),
      supabase
        .from("products")
        .select("*", { count: "exact", head: true })
        .eq("shop_id", shopId)
        .eq("is_active", true),
      supabase
        .from("customers")
        .select("created_at")
        .eq("shop_id", shopId)
        .gte("created_at", thirtyDaysAgo.toISOString()),
    ]);

  const revenue = ((orders ?? []) as Array<{ total: number | string }>).reduce(
    (sum: number, order: { total: number | string }) => sum + Number(order.total),
    0,
  );

  return {
    totalOrders: ordersCount ?? 0,
    revenue,
    activeProducts: productsCount ?? 0,
    newCustomers: customers?.length ?? 0,
  };
}

export async function getShopCategories(shopId: string): Promise<Category[]> {
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase
    .from("categories")
    .select("*")
    .eq("shop_id", shopId)
    .order("sort_order", { ascending: true })
    .order("title", { ascending: true });

  return data ?? [];
}

export async function getShopProducts(shopId: string): Promise<ProductWithCategory[]> {
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase
    .from("products")
    .select("*, category:categories(id, title, slug)")
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false });

  return (data as ProductWithCategory[]) ?? [];
}

export async function getShopOrders(shopId: string): Promise<OrderWithRelations[]> {
  const supabase = await getSupabaseServerClient();
  const { data } = await supabase
    .from("orders")
    .select("*, customer:customers(*), order_items(*, product:products(id, title, slug, image_url))")
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false });

  return (data as OrderWithRelations[]) ?? [];
}

export async function getPublicShopBySlug(slug: string) {
  const supabase = await getSupabaseServerClient();
  const { data: shop } = await supabase
    .from("shops")
    .select(
      "id, name, slug, logo_url, city, phone, delivery_zones, subscription_plan, is_active, suspended_at, created_by, created_at, updated_at, shop_settings(telegram_handle, support_phone, support_url, delivery_fee, currency, checkout_enabled, hero_title, hero_subtitle), subscriptions(status)",
    )
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!shop) {
    return null;
  }

  const normalizedShop = {
    ...shop,
    shop_settings: Array.isArray(shop.shop_settings)
      ? (shop.shop_settings[0] ?? null)
      : shop.shop_settings,
    subscriptions: Array.isArray(shop.subscriptions)
      ? (shop.subscriptions[0] ?? null)
      : shop.subscriptions,
  };

  const [{ data: categories }, { data: products }] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("shop_id", shop.id)
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("products")
      .select("*, category:categories(id, title, slug)")
      .eq("shop_id", shop.id)
      .eq("is_active", true)
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false }),
  ]);

  return {
    shop: normalizedShop as ShopWithSettings,
    categories: (categories as Category[]) ?? [],
    products: (products as ProductWithCategory[]) ?? [],
  };
}
