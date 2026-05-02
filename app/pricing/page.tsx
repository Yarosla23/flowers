import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

import { MarketingFooter } from "@/components/layout/marketing-footer";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatMoney } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { subscriptionPlans } from "@/lib/constants";

export default function PricingPage() {
  return (
    <div className="min-h-screen">
      <MarketingHeader />
      <main className="container py-16 lg:py-24">
        <div className="max-w-3xl space-y-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">Тарифы</p>
          <h1 className="font-display text-6xl font-semibold">Подписки, которые растут вместе с вашим магазином</h1>
          <p className="text-lg text-muted-foreground">
            Начните с демо-режима, а затем подключите ежемесячную оплату через российский платёжный провайдер.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {subscriptionPlans.map((plan) => (
            <Card key={plan.key} className={plan.key === "pro" ? "border-primary" : undefined}>
              <CardHeader>
                <CardTitle>{plan.name}</CardTitle>
                <p className="text-muted-foreground">{plan.description}</p>
                <p className="pt-4 text-5xl font-semibold">{formatMoney(plan.monthlyPrice)}</p>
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
      </main>
      <MarketingFooter />
    </div>
  );
}
