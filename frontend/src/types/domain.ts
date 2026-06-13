export type OrderStatus = "pending" | "confirmed" | "in_delivery" | "completed" | "cancelled";
export type StockStatus = "in_stock" | "low_stock" | "out_of_stock";
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled" | "inactive";
export type SubscriptionPlan = "starter" | "pro" | "business";

export type DeliveryZone = {
  label: string;
  fee: number;
  eta_minutes: number;
};

export type User = {
  id: string;
  email: string;
  full_name: string | null;
  telegram_id: string | null;
  telegram_username: string | null;
  is_super_admin: boolean;
  created_at: string;
};

export type Shop = {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  city: string;
  phone: string;
  delivery_zones: DeliveryZone[];
  subscription_plan: string;
  is_active: boolean;
  created_at: string;
};

export type ShopWithRole = {
  shop: Shop;
  role: string;
};

export type ShopSettings = {
  telegram_chat_id: string | null;
  support_phone: string | null;
  support_url: string | null;
  telegram_handle: string | null;
  delivery_fee: number;
  currency: string;
  checkout_enabled: boolean;
  hero_title: string | null;
  hero_subtitle: string | null;
};

export type Category = {
  id: string;
  shop_id: string;
  title: string;
  slug: string;
  description: string | null;
  sort_order: number;
  is_active: boolean;
  created_at: string;
};

export type Product = {
  id: string;
  shop_id: string;
  category_id: string | null;
  title: string;
  slug: string;
  description: string;
  short_description: string;
  size_label: string | null;
  is_food: boolean;
  weight_grams: number | null;
  price: number;
  old_price: number | null;
  image_url: string | null;
  gallery: string[];
  stock_status: StockStatus;
  featured: boolean;
  is_active: boolean;
  created_at: string;
};

export type OrderItem = {
  id: string;
  title: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  image_url: string | null;
};

export type Order = {
  id: string;
  order_number: number;
  status: OrderStatus;
  currency: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_name: string;
  delivery_phone: string;
  delivery_address: string;
  delivery_note: string | null;
  delivery_at: string | null;
  created_at: string;
  source: string;
  items: OrderItem[];
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  total_orders: number;
  last_order_at: string | null;
  created_at: string;
};

export type CustomerList = {
  items: Customer[];
  page: number;
  limit: number;
  total: number;
};

export type CustomerDetail = Customer & {
  orders: Order[];
};

export type DashboardMetrics = {
  total_orders: number;
  revenue: number;
  active_products: number;
  new_customers: number;
};

export type DashboardDay = {
  key: string;
  label: string;
  orders: number;
  revenue: number;
};

export type DashboardTotals = {
  orders: number;
  revenue: number;
  completed: number;
  pending: number;
  cancelled: number;
  in_delivery: number;
  confirmed: number;
};

export type DashboardOrderAnalytics = {
  period_days: number;
  currency: string;
  days: DashboardDay[];
  totals: DashboardTotals;
  previous_orders: number;
  previous_revenue: number;
  source_telegram: number;
  source_manual: number;
  average_check: number;
};

export type AdminShop = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  suspended_at: string | null;
  subscription_status: SubscriptionStatus | null;
  created_at: string;
};

export type Subscription = {
  plan: string;
  status: SubscriptionStatus;
  current_period_start: string | null;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
};

export type StorefrontShop = {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  city: string;
  phone: string;
  delivery_zones: DeliveryZone[];
  hero_title: string | null;
  hero_subtitle: string | null;
  support_phone: string | null;
  support_url: string | null;
  telegram_handle: string | null;
  delivery_fee: number;
  currency: string;
  checkout_enabled: boolean;
};

export type StorefrontCategory = {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  sort_order: number;
};

export type StorefrontProduct = {
  id: string;
  title: string;
  slug: string;
  description: string;
  short_description: string;
  size_label: string | null;
  is_food: boolean;
  weight_grams: number | null;
  price: number;
  old_price: number | null;
  image_url: string | null;
  gallery: string[];
  stock_status: StockStatus;
  featured: boolean;
  category_id: string | null;
};

export type StorefrontData = {
  shop: StorefrontShop;
  categories: StorefrontCategory[];
  products: StorefrontProduct[];
};
