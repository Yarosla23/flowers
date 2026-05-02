"use client";

import Image from "next/image";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatMoney } from "@/lib/utils";
import type { ProductWithCategory } from "@/types/domain";

export function ProductCard({
  product,
  currency,
  onAdd,
}: {
  product: ProductWithCategory;
  currency: string;
  onAdd: (product: ProductWithCategory) => void;
}) {
  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-[4/5] bg-secondary/35">
        {product.image_url ? (
          <Image src={product.image_url} alt={product.title} fill className="object-cover" />
        ) : null}
      </div>
      <CardContent className="grid gap-4 p-5">
        <div className="space-y-1">
          <p className="font-display text-2xl font-semibold">{product.title}</p>
          <p className="text-sm text-muted-foreground">{product.short_description}</p>
        </div>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-lg font-semibold">{formatMoney(Number(product.price), currency)}</p>
            {product.old_price ? (
              <p className="text-sm text-muted-foreground line-through">
                {formatMoney(Number(product.old_price), currency)}
              </p>
            ) : null}
          </div>

          <Button
            onClick={() => onAdd(product)}
            disabled={product.stock_status === "out_of_stock"}
          >
            {product.stock_status === "out_of_stock" ? "Нет в наличии" : "В корзину"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
