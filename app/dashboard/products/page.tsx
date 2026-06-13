import Image from "next/image";
import Link from "next/link";
import { Camera, Plus, Sparkles, Trash2 } from "lucide-react";

import { deleteProductAction } from "@/actions/products";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmActionButton } from "@/components/ui/confirm-action-button";
import { Card } from "@/components/ui/card";
import { requireShopMembership } from "@/lib/auth";
import { getProductMedia } from "@/lib/media";
import { getShopProducts } from "@/lib/queries";
import { cn, formatMoney } from "@/lib/utils";

function getStockText(stock: string) {
  if (stock === "in_stock") {
    return "В наличии";
  }
  if (stock === "low_stock") {
    return "Мало";
  }
  return "Нет в наличии";
}

export default async function DashboardProductsPage() {
  const membership = await requireShopMembership();
  const products = await getShopProducts(membership.shopId);

  const activeCount = products.filter((product) => product.isActive).length;
  const featuredCount = products.filter((product) => product.featured).length;
  const outOfStockCount = products.filter((product) => product.stockStatus === "out_of_stock").length;

  return (
    <div className="grid gap-6">
      <section className="rounded-[1.9rem] border border-white/85 bg-[linear-gradient(140deg,rgba(248,237,244,0.88)_0%,rgba(242,249,240,0.9)_58%,rgba(255,252,250,0.95)_100%)] p-6 shadow-[0_24px_70px_rgba(189,157,153,0.13)]">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <p className="section-kicker">Catalog Studio</p>
            <h2 className="mt-4 font-display text-5xl font-semibold leading-[0.92]">
              Карточки товаров и услуг
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              Управляйте витриной в стиле flowow: красивые обложки, медиа-галерея и понятная структура для продаж.
            </p>
          </div>
          <Link href="/dashboard/products/new" className={cn(buttonVariants({ size: "lg" }), "gap-2")}>
            <Plus className="h-4 w-4" />
            Новая карточка
          </Link>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <Card className="rounded-[1.2rem] border-white/85 bg-white/88 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Всего</p>
            <p className="mt-2 font-display text-4xl font-semibold">{products.length}</p>
          </Card>
          <Card className="rounded-[1.2rem] border-white/85 bg-white/88 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Активных</p>
            <p className="mt-2 font-display text-4xl font-semibold">{activeCount}</p>
          </Card>
          <Card className="rounded-[1.2rem] border-white/85 bg-white/88 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Рекомендуемых</p>
            <p className="mt-2 font-display text-4xl font-semibold">{featuredCount}</p>
            {outOfStockCount > 0 ? (
              <p className="mt-2 text-xs text-muted-foreground">Нет в наличии: {outOfStockCount}</p>
            ) : null}
          </Card>
        </div>
      </section>

      {products.length === 0 ? (
        <Card className="rounded-[1.5rem] border-dashed border-border bg-white/84 p-8 text-center">
          <p className="text-lg font-semibold">Пока нет карточек</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Создайте первую карточку товара или услуги и заполните медиа-блок.
          </p>
          <div className="mt-5">
            <Link href="/dashboard/products/new" className={cn(buttonVariants(), "gap-2")}>
              <Plus className="h-4 w-4" />
              Добавить карточку
            </Link>
          </div>
        </Card>
      ) : (
        <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {products.map((product) => {
            const media = getProductMedia(product.imageUrl, product.gallery);
            const heroMedia = media[0];
            const mediaCount = media.length;

            return (
              <Card
                key={product.id}
                className="group overflow-hidden rounded-[1.6rem] border-white/85 bg-white/90 shadow-[0_18px_55px_rgba(185,153,149,0.13)] transition duration-300 hover:-translate-y-1"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-[linear-gradient(145deg,rgba(248,238,243,0.88)_0%,rgba(242,248,241,0.9)_100%)]">
                  {heroMedia && heroMedia.kind === "image" ? (
                    <Image
                      src={heroMedia.url}
                      alt={product.title}
                      fill
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  ) : heroMedia && heroMedia.kind === "video" ? (
                    <video
                      src={heroMedia.url}
                      className="h-full w-full object-cover"
                      muted
                      playsInline
                      preload="metadata"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
                      Добавьте обложку и медиа, чтобы карточка выглядела заметно сильнее.
                    </div>
                  )}

                  <div className="absolute left-3 top-3 flex gap-2">
                    {product.category?.title ? (
                      <Badge variant="outline" className="bg-white/92">
                        {product.category.title}
                      </Badge>
                    ) : null}
                    <Badge
                      variant={product.stockStatus === "out_of_stock" ? "destructive" : "outline"}
                      className="bg-white/92"
                    >
                      {getStockText(product.stockStatus)}
                    </Badge>
                  </div>
                </div>

                <div className="grid gap-4 p-4">
                  <div>
                    <p className="font-display text-[1.9rem] font-semibold leading-none">{product.title}</p>
                    <p className="mt-2 min-h-[2.9rem] text-sm leading-6 text-muted-foreground">
                      {product.shortDescription}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {product.sizeLabel ? (
                      <Badge variant="outline">Размер: {product.sizeLabel}</Badge>
                    ) : null}
                    {product.isFood ? <Badge variant="success">Сладости</Badge> : <Badge variant="outline">Услуга / товар</Badge>}
                    {product.featured ? <Badge>Рекомендуемый</Badge> : null}
                    {product.isActive ? <Badge variant="success">Активен</Badge> : <Badge variant="outline">Скрыт</Badge>}
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xl font-semibold">{formatMoney(Number(product.price))}</p>
                      {product.oldPrice ? (
                        <p className="text-sm text-muted-foreground line-through">
                          {formatMoney(Number(product.oldPrice))}
                        </p>
                      ) : null}
                    </div>
                    <div className="inline-flex items-center gap-1 rounded-full border border-white/85 bg-white/90 px-3 py-1 text-xs text-muted-foreground">
                      <Camera className="h-3.5 w-3.5" />
                      {mediaCount}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/shop/${membership.shop.slug}/products/${product.slug}`}
                      className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "flex-1")}
                    >
                      Смотреть
                    </Link>
                    <Link
                      href={`/dashboard/products/${product.id}/edit`}
                      className={cn(buttonVariants({ variant: "outline", size: "sm" }), "flex-1")}
                    >
                      Редактировать
                    </Link>
                    <form action={deleteProductAction} className="flex-1">
                      <input type="hidden" name="productId" value={product.id} />
                      <ConfirmActionButton
                        type="submit"
                        variant="ghost"
                        size="sm"
                        className="w-full gap-1 text-destructive"
                        confirmMessage={`Удалить карточку «${product.title}»? Это действие нельзя отменить.`}
                        pendingLabel="Удаление..."
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Удалить
                      </ConfirmActionButton>
                    </form>
                  </div>
                </div>
              </Card>
            );
          })}
        </section>
      )}

      <section className="rounded-[1.3rem] border border-white/85 bg-white/84 p-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2 text-foreground">
          <Sparkles className="h-4 w-4 text-primary" />
          Быстрый буст карточек
        </div>
        <p className="mt-2">Используйте обложку с крупным объектом, добавляйте видео процесса и держите первые 2 строки описания максимально конкретными.</p>
      </section>
    </div>
  );
}
