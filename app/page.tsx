import Link from "next/link";
import { ArrowRight, CheckCircle2, Flower2, ShoppingBag, Sparkles } from "lucide-react";

import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { subscriptionPlans } from "@/lib/constants";
import { cn, formatMoney } from "@/lib/utils";

const highlights = [
  {
    icon: Flower2,
    title: "Витрины прямо в Telegram",
    description: "Запускайте мобильную витрину букетов для каждого магазина в единой SaaS-платформе.",
  },
  {
    icon: ShoppingBag,
    title: "Быстрое оформление заказа",
    description: "Собирайте адрес, телефон и комментарии, сохраняйте заказы и уведомляйте флориста в Telegram.",
  },
  {
    icon: Sparkles,
    title: "Подписка для каждого магазина",
    description: "Монетизируйте платформу через ежемесячные подписки и масштабируемую инфраструктуру.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <MarketingHeader />

      <main>
        <section className="container grid gap-14 py-16 lg:grid-cols-[1.2fr_0.8fr] lg:py-24">
          <div className="space-y-8">
            <p className="inline-flex items-center rounded-full border border-border bg-white/80 px-4 py-2 text-sm font-medium shadow-sm">
              SaaS-платформа для цветочных магазинов
            </p>
            <div className="space-y-5">
              <h1 className="max-w-4xl font-display text-6xl font-semibold leading-none text-balance md:text-7xl">
                Запустите цветочный магазин в Telegram за 1 день
              </h1>
              <p className="max-w-2xl text-lg text-muted-foreground md:text-xl">
                Продавайте букеты, принимайте заказы, ведите клиентов и развивайте повторные продажи.
              </p>
            </div>
            <div className="flex flex-wrap gap-4">
              <Link href="/register" className={cn(buttonVariants({ size: "lg" }))}>
                Начать бесплатно
              </Link>
              <Link
                href="/features"
                className={cn(buttonVariants({ variant: "outline", size: "lg" }))}
              >
                Смотреть возможности
              </Link>
            </div>
            <div className="grid gap-3 text-sm text-muted-foreground">
              {["Supabase Auth и Postgres", "Уведомления о заказах в Telegram", "Российская онлайн-оплата и демо-режим"].map(
                (item) => (
                  <p key={item} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-success" />
                    {item}
                  </p>
                ),
              )}
            </div>
          </div>

          <Card className="overflow-hidden bg-white/95">
            <CardHeader>
              <CardTitle className="text-3xl">Сделано для современных цветочных магазинов</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="rounded-[1.5rem] bg-hero-bloom p-6">
                <p className="font-display text-4xl">Rose City</p>
                <p className="mt-2 text-muted-foreground">
                  Букеты день-в-день, оформление заказа в Telegram и уведомления владельцу в одном потоке.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {highlights.map((highlight) => (
                  <div
                    key={highlight.title}
                    className="rounded-[1.5rem] border border-border bg-white p-5"
                  >
                    <highlight.icon className="h-5 w-5 text-primary" />
                    <p className="mt-4 font-semibold">{highlight.title}</p>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {highlight.description}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        <section className="container py-8 lg:py-16">
          <div className="grid gap-6 md:grid-cols-3">
            {highlights.map((highlight) => (
              <Card key={highlight.title}>
                <CardHeader>
                  <highlight.icon className="h-6 w-6 text-primary" />
                  <CardTitle className="pt-4 text-2xl">{highlight.title}</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground">
                  {highlight.description}
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section className="container py-16">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
                Тарифы
              </p>
              <h2 className="font-display text-5xl font-semibold">Выберите тариф для роста вашего магазина</h2>
            </div>
            <Link href="/pricing" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
              Сравнить тарифы
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {subscriptionPlans.map((plan) => (
              <Card key={plan.key} className={plan.key === "pro" ? "border-primary" : undefined}>
                <CardHeader>
                  <CardTitle>{plan.name}</CardTitle>
                  <p className="text-muted-foreground">{plan.description}</p>
                  <p className="pt-4 text-4xl font-semibold">{formatMoney(plan.monthlyPrice)}</p>
                </CardHeader>
                <CardContent className="grid gap-3">
                  {plan.features.map((feature) => (
                    <p key={feature} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      {feature}
                    </p>
                  ))}
                  <Link href="/register" className={cn(buttonVariants(), "mt-4")}>
                    Начать бесплатно
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>

      <MarketingFooter />
    </div>
  );
}
