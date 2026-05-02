export const subscriptionPlans = [
  {
    key: "starter",
    name: "Стартовый",
    description: "Для независимых флористов, запускающихся в Telegram.",
    monthlyPrice: 1990,
    priceIdEnvKey: "STRIPE_STARTER_PRICE_ID",
    features: ["1 магазин", "До 50 букетов", "Уведомления о заказах в Telegram"],
  },
  {
    key: "pro",
    name: "Профессиональный",
    description: "Для растущих магазинов с большим каталогом и постоянными покупателями.",
    monthlyPrice: 4990,
    priceIdEnvKey: "STRIPE_PRO_PRICE_ID",
    features: ["1 магазин", "Неограниченно букетов", "Приоритетная поддержка"],
  },
  {
    key: "business",
    name: "Бизнес",
    description: "Для премиальных цветочных брендов с большим объемом заказов.",
    monthlyPrice: 9990,
    priceIdEnvKey: "STRIPE_BUSINESS_PRICE_ID",
    features: ["Многопользовательский доступ", "Продвинутая аналитика", "VIP онбординг"],
  },
] as const;

export const freeAccessPlan = {
  key: "free",
  name: "Бесплатный",
  description: "Для демо, тестирования и администраторов платформы без обязательной оплаты.",
  monthlyPrice: 0,
  features: ["1 магазин", "Полный доступ без оплаты", "Подходит для тестирования и демо"],
} as const;

export const orderStatuses = [
  "pending",
  "confirmed",
  "in_delivery",
  "completed",
  "cancelled",
] as const;

export const stockStatuses = ["in_stock", "low_stock", "out_of_stock"] as const;

export const dashboardNavigation = [
  { href: "/dashboard", label: "Обзор" },
  { href: "/dashboard/products", label: "Товары" },
  { href: "/dashboard/categories", label: "Категории" },
  { href: "/dashboard/orders", label: "Заказы" },
  { href: "/dashboard/customers", label: "Клиенты" },
  { href: "/dashboard/billing", label: "Подписка" },
  { href: "/dashboard/settings", label: "Настройки" },
];
