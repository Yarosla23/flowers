import type {
  Category,
  Customer,
  Order,
  OrderItem,
  Product,
  Shop,
  ShopSettings,
  ShopUser,
  Subscription,
  User,
} from "@prisma/client";

export type { Category, Customer, Order, OrderItem, Product, Shop, ShopSettings, ShopUser, Subscription, User };

export type Json = unknown;

export type OrderStatus = "pending" | "confirmed" | "in_delivery" | "completed" | "cancelled";

export type Profile = {
  id: string;
  name: string | null;
  image: string | null;
  isSuperAdmin: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type ProductWithCategory = Product & {
  category: Pick<Category, "id" | "title" | "slug"> | null;
};

export type OrderWithRelations = Order & {
  customer: Customer | null;
  orderItems: Array<
    OrderItem & {
      product: Pick<Product, "id" | "title" | "slug" | "imageUrl"> | null;
    }
  >;
};

export type DashboardOrder = Omit<
  Pick<Order, "id" | "orderNumber" | "status" | "currency" | "total" | "deliveryName" | "deliveryPhone" | "deliveryAddress" | "deliveryNote" | "deliveryAt" | "createdAt">,
  "status"
> & {
  status: OrderStatus;
  orderItems: Array<Pick<OrderItem, "id" | "title" | "quantity">>;
};

export type DashboardRecentOrder = Omit<
  Pick<Order, "id" | "orderNumber" | "status" | "currency" | "total" | "deliveryName">,
  "status"
> & { status: OrderStatus };

export type DashboardAnalyticsDay = {
  key: string;
  label: string;
  orders: number;
  revenue: number;
};

export type DashboardOrderAnalytics = {
  periodDays: number;
  currency: string;
  days: DashboardAnalyticsDay[];
  totals: {
    orders: number;
    revenue: number;
    completed: number;
    pending: number;
    cancelled: number;
    inDelivery: number;
    confirmed: number;
  };
  previousTotals: {
    orders: number;
    revenue: number;
  };
  sourceTotals: {
    telegram: number;
    manual: number;
  };
  averageCheck: number;
  previousAverageCheck: number;
  bestDay: DashboardAnalyticsDay | null;
  worstDay: DashboardAnalyticsDay | null;
};

export type ShopWithSettings = Shop & {
  settings: ShopSettings | null;
  subscription: Subscription | null;
};
