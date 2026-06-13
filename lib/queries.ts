import { cache } from "react";
import { Decimal } from "@prisma/client/runtime/library";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import type {
  Category,
  DashboardAnalyticsDay,
  DashboardOrder,
  DashboardOrderAnalytics,
  DashboardRecentOrder,
  ProductWithCategory,
  ShopWithSettings,
} from "@/types/domain";

const ANALYTICS_TIME_ZONE = "Europe/Moscow";
const dayKeyFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: ANALYTICS_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const dayLabelFormatter = new Intl.DateTimeFormat("ru-RU", {
  timeZone: ANALYTICS_TIME_ZONE,
  day: "numeric",
  month: "short",
});

function formatDayKey(date: Date) {
  const parts = dayKeyFormatter.formatToParts(date);
  const year = parts.find((p) => p.type === "year")?.value ?? "1970";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

function buildDaySkeleton(periodDays: number): DashboardAnalyticsDay[] {
  const days: DashboardAnalyticsDay[] = [];
  const anchor = new Date();

  for (let offset = periodDays - 1; offset >= 0; offset -= 1) {
    const current = new Date(anchor);
    current.setDate(anchor.getDate() - offset);
    days.push({
      key: formatDayKey(current),
      label: dayLabelFormatter.format(current).replace(".", ""),
      orders: 0,
      revenue: 0,
    });
  }

  return days;
}

export const getDashboardContext = cache(async () => {
  const session = await auth();
  if (!session?.user) return null;

  const membership = await prisma.shopUser.findFirst({
    where: { userId: session.user.id },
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

  return membership as
    | {
        shopId: string;
        role: string;
        shop: ShopWithSettings;
      }
    | null;
});

export async function getDashboardMetrics(shopId: string) {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [ordersCount, recentOrders, productsCount, customersCount] = await Promise.all([
    prisma.order.count({ where: { shopId } }),
    prisma.order.findMany({
      where: { shopId },
      select: { total: true },
      orderBy: { createdAt: "desc" },
      take: 30,
    }),
    prisma.product.count({ where: { shopId, isActive: true } }),
    prisma.customer.count({
      where: { shopId, createdAt: { gte: thirtyDaysAgo } },
    }),
  ]);

  const revenue = recentOrders.reduce(
    (sum, order) => sum + Number(order.total),
    0,
  );

  return {
    totalOrders: ordersCount,
    revenue,
    activeProducts: productsCount,
    newCustomers: customersCount,
  };
}

export async function getDashboardOrderAnalytics(
  shopId: string,
  periodDays = 14,
): Promise<DashboardOrderAnalytics> {
  const days = buildDaySkeleton(periodDays);
  const dayIndex = new Map(days.map((day, index) => [day.key, index]));

  const currentPeriodStart = new Date();
  currentPeriodStart.setDate(currentPeriodStart.getDate() - (periodDays - 1));
  currentPeriodStart.setHours(0, 0, 0, 0);

  const previousPeriodStart = new Date(currentPeriodStart);
  previousPeriodStart.setDate(previousPeriodStart.getDate() - periodDays);

  const orders = await prisma.order.findMany({
    where: {
      shopId,
      createdAt: { gte: previousPeriodStart },
    },
    select: { createdAt: true, total: true, status: true, source: true, currency: true },
    orderBy: { createdAt: "asc" },
  });

  const totals = {
    orders: 0,
    revenue: 0,
    completed: 0,
    pending: 0,
    cancelled: 0,
    inDelivery: 0,
    confirmed: 0,
  };
  const previousTotals = { orders: 0, revenue: 0 };
  const sourceTotals = { telegram: 0, manual: 0 };
  const currency = orders.at(-1)?.currency ?? "RUB";

  for (const order of orders) {
    const total = Number(order.total);
    const dayKey = formatDayKey(order.createdAt);
    const isCurrentPeriod = order.createdAt >= currentPeriodStart;

    if (isCurrentPeriod) {
      totals.orders += 1;
      totals.revenue += total;

      if (order.status === "completed") totals.completed += 1;
      if (order.status === "pending") totals.pending += 1;
      if (order.status === "cancelled") totals.cancelled += 1;
      if (order.status === "in_delivery") totals.inDelivery += 1;
      if (order.status === "confirmed") totals.confirmed += 1;

      if (order.source === "telegram_webapp") {
        sourceTotals.telegram += 1;
      } else {
        sourceTotals.manual += 1;
      }

      const index = dayIndex.get(dayKey);
      if (index !== undefined) {
        days[index] = {
          ...days[index],
          orders: days[index].orders + 1,
          revenue: days[index].revenue + total,
        };
      }
    } else {
      previousTotals.orders += 1;
      previousTotals.revenue += total;
    }
  }

  const averageCheck = totals.orders > 0 ? totals.revenue / totals.orders : 0;
  const previousAverageCheck =
    previousTotals.orders > 0 ? previousTotals.revenue / previousTotals.orders : 0;
  const bestDay =
    days.reduce<DashboardAnalyticsDay | null>((acc, day) => {
      if (!acc || day.revenue > acc.revenue) return day;
      return acc;
    }, null);
  const worstDay =
    days.reduce<DashboardAnalyticsDay | null>((acc, day) => {
      if (!acc || day.revenue < acc.revenue) return day;
      return acc;
    }, null);

  return {
    periodDays,
    currency,
    days,
    totals,
    previousTotals,
    sourceTotals,
    averageCheck,
    previousAverageCheck,
    bestDay,
    worstDay,
  };
}

export async function getShopCategories(shopId: string): Promise<Category[]> {
  return prisma.category.findMany({
    where: { shopId },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
  });
}

export async function getShopProducts(shopId: string): Promise<ProductWithCategory[]> {
  const products = await prisma.product.findMany({
    where: { shopId },
    include: {
      category: { select: { id: true, title: true, slug: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return products as ProductWithCategory[];
}

export async function getShopOrders(shopId: string): Promise<DashboardOrder[]> {
  const orders = await prisma.order.findMany({
    where: { shopId },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      currency: true,
      total: true,
      deliveryName: true,
      deliveryPhone: true,
      deliveryAddress: true,
      deliveryNote: true,
      deliveryAt: true,
      createdAt: true,
      orderItems: {
        select: { id: true, title: true, quantity: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return orders as DashboardOrder[];
}

export async function getDashboardRecentOrders(
  shopId: string,
  limit = 5,
): Promise<DashboardRecentOrder[]> {
  const orders = await prisma.order.findMany({
    where: { shopId },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      currency: true,
      total: true,
      deliveryName: true,
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return orders as DashboardRecentOrder[];
}

export async function getPublicShopBySlug(slug: string) {
  const shop = await prisma.shop.findFirst({
    where: { slug, isActive: true },
    include: {
      settings: true,
      subscription: true,
    },
  });

  if (!shop) return null;

  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      where: { shopId: shop.id, isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.product.findMany({
      where: { shopId: shop.id, isActive: true },
      include: { category: { select: { id: true, title: true, slug: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return {
    shop: shop as ShopWithSettings,
    categories: categories as Category[],
    products: products as ProductWithCategory[],
  };
}

export async function getPublicShopProductBySlug(shopSlug: string, productSlug: string) {
  const shop = await prisma.shop.findFirst({
    where: { slug: shopSlug, isActive: true },
    include: {
      settings: true,
      subscription: true,
    },
  });

  if (!shop) return null;

  const [product, relatedProducts] = await Promise.all([
    prisma.product.findFirst({
      where: { shopId: shop.id, slug: productSlug, isActive: true },
      include: { category: { select: { id: true, title: true, slug: true } } },
    }),
    prisma.product.findMany({
      where: { shopId: shop.id, isActive: true, NOT: { slug: productSlug } },
      include: { category: { select: { id: true, title: true, slug: true } } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      take: 3,
    }),
  ]);

  return {
    shop: shop as ShopWithSettings,
    product: product as ProductWithCategory | null,
    relatedProducts: relatedProducts as ProductWithCategory[],
  };
}
