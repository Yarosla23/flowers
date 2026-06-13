"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  Clock3,
  MessageCircle,
  PlayCircle,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";

import { CartPanel } from "@/components/storefront/cart-panel";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { canAcceptOrders, isBillingDemoMode } from "@/lib/billing";
import { getProductMedia } from "@/lib/media";
import { cn, formatMoney } from "@/lib/utils";
import { useCart } from "@/hooks/use-cart";
import type { ProductWithCategory, ShopWithSettings } from "@/types/domain";

type ProductDetailShellProps = {
  shop: ShopWithSettings;
  product: ProductWithCategory;
  relatedProducts: ProductWithCategory[];
};

export function ProductDetailShell({
  shop,
  product,
  relatedProducts,
}: ProductDetailShellProps) {
  const cart = useCart(shop.slug);
  const settings = shop.settings;
  const subscription = shop.subscription;
  const currency = settings?.currency ?? "RUB";
  const demoMode = isBillingDemoMode();
  const orderingDisabled = !canAcceptOrders({
    checkoutEnabled: settings?.checkoutEnabled,
    subscriptionStatus: subscription?.status,
  });
  const media = useMemo(
    () => getProductMedia(product.imageUrl, product.gallery),
    [product.imageUrl, product.gallery],
  );
  const [activeMediaUrl, setActiveMediaUrl] = useState(media[0]?.url ?? null);
  const activeMedia = media.find((item) => item.url === activeMediaUrl) ?? media[0] ?? null;
  const cartQuantity =
    cart.items.find((item) => item.productId === product.id)?.quantity ?? 0;

  const stockLabel =
    product.stockStatus === "in_stock"
      ? "В наличии"
      : product.stockStatus === "low_stock"
        ? "Осталось немного"
        : "Нет в наличии";

  function addToCart() {
    cart.addItem({
      productId: product.id,
      title: product.title,
      imageUrl: product.imageUrl,
      price: Number(product.price),
    });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid gap-8">
        <section className="rounded-[2rem] border border-white/85 bg-[linear-gradient(145deg,rgba(255,255,255,0.88)_0%,rgba(252,247,249,0.86)_60%,rgba(243,250,241,0.84)_100%)] p-5 shadow-[0_26px_90px_rgba(186,156,151,0.14)] sm:p-6 lg:p-8">
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <Link
              href={`/shop/${shop.slug}#catalog`}
              className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/90 px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent/65"
            >
              <ArrowLeft className="h-4 w-4" />
              Назад в витрину
            </Link>
            <Badge variant="outline" className="bg-white/90">
              {product.category?.title ?? "Каталог"}
            </Badge>
            <Badge
              variant={product.stockStatus === "out_of_stock" ? "destructive" : "success"}
              className="bg-white/90"
            >
              {stockLabel}
            </Badge>
            <Badge variant="outline" className="bg-white/90">
              Медиа: {media.length}
            </Badge>
          </div>

          <div className="grid gap-8 xl:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
            <div className="grid gap-4">
              <div className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-white/80 bg-[linear-gradient(160deg,rgba(249,240,245,0.9)_0%,rgba(243,249,241,0.88)_100%)]">
                {activeMedia ? (
                  activeMedia.kind === "video" ? (
                    <video
                      src={activeMedia.url}
                      controls
                      className="h-full w-full object-cover"
                      preload="metadata"
                    />
                  ) : (
                    <Image
                      src={activeMedia.url}
                      alt={product.title}
                      fill
                      className="object-cover"
                      priority
                    />
                  )
                ) : (
                  <div className="flex h-full items-center justify-center px-8 text-center text-sm leading-6 text-muted-foreground">
                    Добавьте фото или видео, чтобы карточка смотрелась выразительнее.
                  </div>
                )}
              </div>

              {media.length > 1 ? (
                <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
                  {media.map((item, index) => (
                    <button
                      key={`${item.url}-${index}`}
                      type="button"
                      onClick={() => setActiveMediaUrl(item.url)}
                      className={cn(
                        "relative aspect-square overflow-hidden rounded-[1.05rem] border bg-white transition",
                        activeMedia?.url === item.url
                          ? "border-primary shadow-[0_10px_24px_rgba(107,143,112,0.2)]"
                          : "border-white/85 hover:border-primary/45",
                      )}
                    >
                      {item.kind === "video" ? (
                        <>
                          <video
                            src={item.url}
                            className="h-full w-full object-cover"
                            muted
                            playsInline
                            preload="metadata"
                          />
                          <span className="absolute inset-0 flex items-center justify-center">
                            <PlayCircle className="h-7 w-7 text-white/90 drop-shadow" />
                          </span>
                        </>
                      ) : (
                        <Image
                          src={item.url}
                          alt={`${product.title} — медиа ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid gap-5">
              <div className="rounded-[1.5rem] border border-white/80 bg-white/88 p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Product page
                </p>
                <h1 className="mt-3 font-display text-5xl font-semibold leading-[0.95] sm:text-6xl">
                  {product.title}
                </h1>
                <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                  {product.shortDescription}
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {product.sizeLabel ? (
                    <Badge variant="outline">Размер: {product.sizeLabel}</Badge>
                  ) : null}
                  {product.isFood ? <Badge variant="success">Сладости</Badge> : <Badge variant="outline">Услуга / товар</Badge>}
                  {product.isFood && product.weightGrams ? (
                    <Badge variant="outline">{product.weightGrams} г</Badge>
                  ) : null}
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-white/80 bg-[linear-gradient(140deg,rgba(249,239,244,0.9)_0%,rgba(243,249,241,0.9)_100%)] p-5">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                      Стоимость
                    </p>
                    <div className="mt-2 flex items-end gap-3">
                      <p className="font-display text-5xl font-semibold">
                        {formatMoney(Number(product.price), currency)}
                      </p>
                      {product.oldPrice ? (
                        <p className="pb-1 text-lg text-muted-foreground line-through">
                          {formatMoney(Number(product.oldPrice), currency)}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {cartQuantity > 0 ? (
                    <div className="rounded-full border border-white/85 bg-white/88 px-4 py-2 text-sm font-semibold">
                      В заказе: {cartQuantity}
                    </div>
                  ) : null}
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-2">
                  <Button
                    type="button"
                    onClick={addToCart}
                    disabled={orderingDisabled || product.stockStatus === "out_of_stock"}
                    className="min-h-12"
                  >
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    {product.stockStatus === "out_of_stock" ? "Нет в наличии" : "Добавить в заказ"}
                  </Button>

                  {settings?.telegramHandle ? (
                    <a
                      href={`https://t.me/${settings.telegramHandle.replace("@", "")}`}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "lg" }),
                        "inline-flex min-h-12 gap-2 border-white/85 bg-white/88",
                      )}
                    >
                      <MessageCircle className="h-4 w-4" />
                      Написать в Telegram
                    </a>
                  ) : (
                    <div className="rounded-full border border-white/75 bg-white/80 px-4 py-3 text-center text-sm text-muted-foreground">
                      Контакты в чате будут доступны после настройки профиля магазина.
                    </div>
                  )}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-[1.2rem] border border-white/80 bg-white/84 p-4 text-sm text-muted-foreground">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <p className="mt-2">Универсальная карточка для товаров и услуг.</p>
                </div>
                <div className="rounded-[1.2rem] border border-white/80 bg-white/84 p-4 text-sm text-muted-foreground">
                  <Truck className="h-4 w-4 text-primary" />
                  <p className="mt-2">Быстрое оформление внутри той же витрины.</p>
                </div>
                <div className="rounded-[1.2rem] border border-white/80 bg-white/84 p-4 text-sm text-muted-foreground">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                  <p className="mt-2">Актуальность и доступность всегда под контролем.</p>
                </div>
              </div>

              <div className="rounded-[1.5rem] border border-white/80 bg-white/84 p-5 sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Полное описание
                </p>
                <div className="mt-4 whitespace-pre-line text-base leading-8 text-foreground/88">
                  {product.description || "Описание товара пока не добавлено."}
                </div>
              </div>
            </div>
          </div>
        </section>

        {demoMode ? (
          <section className="rounded-[1.5rem] border border-primary/25 bg-primary/5 p-5 text-sm text-foreground">
            Демо-режим активен: карточка и оформление заказа доступны без оплаченной подписки.
          </section>
        ) : null}

        {orderingDisabled ? (
          <section className="rounded-[1.5rem] border border-destructive/25 bg-destructive/5 p-5 text-sm text-destructive">
            Заказы временно отключены: подписка магазина неактивна или прием заказов на паузе.
          </section>
        ) : null}

        {relatedProducts.length > 0 ? (
          <section className="grid gap-5">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-muted-foreground">
                  Related
                </p>
                <h2 className="mt-2 font-display text-4xl font-semibold leading-[0.96]">
                  Похожие товары
                </h2>
              </div>
              <Link
                href={`/shop/${shop.slug}#catalog`}
                className="focus-ring text-sm font-semibold text-primary transition hover:text-foreground"
              >
                Вернуться к каталогу
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard
                  key={relatedProduct.id}
                  product={relatedProduct}
                  currency={currency}
                  shopSlug={shop.slug}
                  onAdd={(selected) =>
                    cart.addItem({
                      productId: selected.id,
                      title: selected.title,
                      imageUrl: selected.imageUrl,
                      price: Number(selected.price),
                    })
                  }
                />
              ))}
            </div>
          </section>
        ) : null}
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
