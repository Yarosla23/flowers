"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { MessageCircle } from "lucide-react";

import { CartPanel } from "@/components/storefront/cart-panel";
import { ProductCard } from "@/components/storefront/product-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "@/hooks/use-cart";
import { canAcceptOrders, isBillingDemoMode } from "@/lib/billing";
import { cn } from "@/lib/utils";
import type { Category, ProductWithCategory, ShopWithSettings } from "@/types/domain";

export function StorefrontShell({
  shop,
  categories,
  products,
}: {
  shop: ShopWithSettings;
  categories: Category[];
  products: ProductWithCategory[];
}) {
  const cart = useCart(shop.slug);
  const settings = shop.shop_settings;
  const subscription = shop.subscriptions;
  const currency = settings?.currency ?? "RUB";
  const demoMode = isBillingDemoMode();
  const orderingDisabled = !canAcceptOrders({
    checkoutEnabled: settings?.checkout_enabled,
    subscriptionStatus: subscription?.status,
  });
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const visibleProducts = useMemo(() => {
    if (activeCategory === "all") {
      return products;
    }

    return products.filter((product) => product.category?.slug === activeCategory);
  }, [activeCategory, products]);

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
      <div className="grid gap-8">
        <section className="overflow-hidden rounded-[2rem] bg-hero-bloom p-8 shadow-bloom">
          <div className="max-w-2xl space-y-5">
            {shop.logo_url ? (
              <div className="relative h-20 w-20 overflow-hidden rounded-[1.5rem] border border-white/70 bg-white shadow-sm">
                <Image src={shop.logo_url} alt={shop.name} fill className="object-cover" />
              </div>
            ) : null}
            <Badge variant="outline">{shop.city}</Badge>
            <h1 className="font-display text-5xl font-semibold text-balance md:text-6xl">
              {settings?.hero_title ?? `Свежие цветы от ${shop.name}`}
            </h1>
            <p className="max-w-xl text-lg text-muted-foreground">
              {settings?.hero_subtitle ??
                "Элегантные букеты, быстрая доставка и удобное оформление заказа прямо внутри Telegram."}
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                onClick={() => {
                  const catalog = document.getElementById("catalog");
                  catalog?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Смотреть букеты
              </Button>
              {settings?.telegram_handle ? (
                <a
                  href={`https://t.me/${settings.telegram_handle.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: "outline" }), "inline-flex gap-2")}
                >
                  <MessageCircle className="h-4 w-4" />
                  Написать в Telegram
                </a>
              ) : null}
            </div>
          </div>
        </section>

        <section className="flex flex-wrap gap-3">
          <button type="button" onClick={() => setActiveCategory("all")}>
            <Badge variant={activeCategory === "all" ? "default" : "outline"}>Все</Badge>
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(category.slug)}
            >
              <Badge variant={activeCategory === category.slug ? "default" : "outline"}>
                {category.title}
              </Badge>
            </button>
          ))}
        </section>

        {demoMode ? (
          <section className="rounded-[1.5rem] border border-primary/25 bg-primary/5 p-5 text-sm text-foreground">
            Демо-режим активен: витрина и оформление заказов работают без оплаченной подписки.
          </section>
        ) : null}

        {orderingDisabled ? (
          <section className="rounded-[1.5rem] border border-destructive/25 bg-destructive/5 p-5 text-sm text-destructive">
            Новые заказы временно отключены, потому что подписка магазина неактивна или оформление заказов поставлено на паузу.
          </section>
        ) : null}

        <section id="catalog" className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleProducts.length > 0 ? (
            visibleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                onAdd={(selected) =>
                  cart.addItem({
                    productId: selected.id,
                    title: selected.title,
                    imageUrl: selected.image_url,
                    price: Number(selected.price),
                  })
                }
              />
            ))
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-border p-6 text-sm text-muted-foreground">
              В этой категории пока нет доступных букетов.
            </div>
          )}
        </section>
      </div>

      <div className="lg:sticky lg:top-24 lg:self-start">
        <CartPanel
          shopSlug={shop.slug}
          currency={currency}
          disabled={orderingDisabled}
          items={cart.items}
          total={cart.total}
          itemCount={cart.itemCount}
          onUpdateQuantity={cart.updateQuantity}
          onRemoveItem={cart.removeItem}
          onCheckoutSuccess={cart.clear}
        />
      </div>
    </div>
  );
}
