import { Link } from "react-router-dom";
import { PackageX, ShoppingBag } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, formatMoney } from "@/lib/utils";
import type { StorefrontProduct } from "@/types/domain";

export function ProductCard({
  product,
  currency,
  shopSlug,
  onAdd,
}: {
  product: StorefrontProduct;
  currency: string;
  shopSlug: string;
  onAdd: (product: StorefrontProduct) => void;
}) {
  const productHref = `/shop/${shopSlug}/products/${product.slug}`;
  const isOutOfStock = product.stock_status === "out_of_stock";
  const stockLabel =
    product.stock_status === "in_stock"
      ? "В наличии"
      : product.stock_status === "low_stock"
        ? "Осталось немного"
        : "Нет в наличии";

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[1.35rem] border border-white/85 bg-white/92 shadow-[0_14px_42px_rgba(185,153,148,0.12)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_24px_72px_rgba(182,151,145,0.16)] focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
        isOutOfStock && "bg-muted/55 opacity-75 grayscale-[0.15] hover:translate-y-0 hover:shadow-[0_14px_42px_rgba(185,153,148,0.1)]",
      )}
    >
      <Link
        to={productHref}
        className="absolute inset-0 z-20 rounded-[1.35rem]"
        aria-label={`Открыть карточку: ${product.title}`}
      />

      <div className="relative aspect-[4/5] overflow-hidden bg-[linear-gradient(180deg,rgba(250,241,244,0.92)_0%,rgba(244,248,241,0.9)_100%)]">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.title}
            loading="lazy"
            decoding="async"
            className={cn(
              "absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]",
              isOutOfStock && "grayscale",
            )}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-[linear-gradient(180deg,rgba(249,240,243,0.95)_0%,rgba(241,247,239,0.92)_100%)] px-8 text-center text-sm leading-6 text-muted-foreground">
            Красивое главное фото товара будет особенно хорошо смотреться в витрине.
          </div>
        )}

        {isOutOfStock ? (
          <div className="pointer-events-none absolute inset-x-4 bottom-4 z-30 flex items-center justify-center gap-2 rounded-full bg-white/92 px-4 py-2 text-sm font-semibold text-muted-foreground shadow-sm backdrop-blur">
            <PackageX className="h-4 w-4" />
            Нет в наличии
          </div>
        ) : null}
      </div>

      <div
        className={cn(
          "pointer-events-none relative z-30 flex flex-1 flex-col gap-4 p-4 sm:p-5",
          isOutOfStock && "text-muted-foreground",
        )}
      >
        <div className="grid gap-2">
          <p className="font-display text-[1.45rem] font-semibold leading-[1.02] transition group-hover:text-primary sm:text-[1.62rem]">
            {product.title}
          </p>
          <p className="line-clamp-2 min-h-[2.75rem] text-sm leading-6 text-muted-foreground">
            {product.short_description}
          </p>
        </div>

        <div className="mt-auto grid gap-3">
          <div>
            <p className="text-xl font-semibold leading-none">{formatMoney(Number(product.price), currency)}</p>
            {product.old_price ? (
              <p className="mt-1 text-sm text-muted-foreground line-through">
                {formatMoney(Number(product.old_price), currency)}
              </p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={isOutOfStock ? "destructive" : product.stock_status === "low_stock" ? "outline" : "success"}
              className={cn("bg-white/88", !isOutOfStock && product.stock_status === "low_stock" && "text-primary")}
            >
              {stockLabel}
            </Badge>
            {product.size_label ? (
              <Badge variant="outline" className="bg-white/84">
                {product.size_label}
              </Badge>
            ) : null}
            {product.is_food && product.weight_grams ? (
              <Badge variant="outline" className="bg-white/84">
                {product.weight_grams} г
              </Badge>
            ) : null}
          </div>

          {!isOutOfStock ? (
            <Button
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                onAdd(product);
              }}
              className="pointer-events-auto relative z-40 h-12 w-full"
            >
              <ShoppingBag className="mr-2 h-4 w-4" />
              Добавить в корзину
            </Button>
          ) : null}
        </div>
      </div>
    </article>
  );
}
