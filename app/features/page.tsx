import { Globe2, ShieldCheck, Store, Wallet } from "lucide-react";

import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Store,
    title: "Мультитенантная архитектура",
    description:
      "У каждого магазина свои товары, заказы, клиенты, настройки и подписка с изоляцией данных по shop_id и RLS.",
  },
  {
    icon: Globe2,
    title: "Витрина для Telegram Web App",
    description:
      "Публичная мобильная витрина по адресу магазина со списком категорий, карточками букетов, корзиной и оформлением заказа.",
  },
  {
    icon: Wallet,
    title: "Ежемесячная подписка",
    description:
      "ЮKassa или другой платёжный провайдер синхронизируют тариф, статус оплаты и доступ магазина к платформе.",
  },
  {
    icon: ShieldCheck,
    title: "Продакшн-уровень безопасности",
    description:
      "Валидация через Zod, защищённые маршруты панели, безопасные webhook'и, rate limit на оформление заказа и отсутствие секретов на клиенте.",
  },
];

export default function FeaturesPage() {
  return (
    <div className="min-h-screen">
      <MarketingHeader />
      <main className="container py-16 lg:py-24">
        <div className="max-w-3xl space-y-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
            Возможности
          </p>
          <h1 className="font-display text-6xl font-semibold">Сделано для цветочных магазинов, которые продают в мессенджерах</h1>
          <p className="text-lg text-muted-foreground">
            FlowerSaaS объединяет витрины, оформление заказов, Telegram-уведомления, подписки и инструменты управления в одной платформе на Next.js.
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <feature.icon className="h-6 w-6 text-primary" />
                <CardTitle className="pt-4 text-3xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="text-muted-foreground">
                {feature.description}
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
      <MarketingFooter />
    </div>
  );
}
