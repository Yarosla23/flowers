import { Minus, Plus, ShoppingBag, X } from "lucide-react";

import { CheckoutForm } from "@/components/storefront/checkout-form";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/utils";

type CartPanelProps = {
  shopSlug: string;
  currency: string;
  disabled?: boolean;
  items: Array<{
    productId: string;
    title: string;
    imageUrl?: string | null;
    price: number;
    quantity: number;
  }>;
  total: number;
  itemCount: number;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckoutSuccess: () => void;
};

export function CartPanel({
  shopSlug,
  currency,
  disabled,
  items,
  total,
  itemCount,
  onUpdateQuantity,
  onRemoveItem,
  onCheckoutSuccess,
}: CartPanelProps) {
  return (
    <aside className="rounded-[1.75rem] border border-white/70 bg-white/95 p-5 shadow-bloom">
      <div className="mb-5 flex items-center gap-3">
        <div className="rounded-full bg-secondary p-3">
          <ShoppingBag className="h-5 w-5" />
        </div>
        <div>
          <p className="font-display text-2xl">Корзина</p>
          <p className="text-sm text-muted-foreground">Выбрано позиций: {itemCount}</p>
        </div>
      </div>

      <div className="grid gap-4">
        {items.length === 0 ? (
          <div className="rounded-[1.25rem] border border-dashed border-border p-5 text-sm text-muted-foreground">
            Здесь появятся выбранные букеты.
          </div>
        ) : (
          items.map((item) => (
            <div key={item.productId} className="grid grid-cols-[64px_1fr] gap-3 rounded-[1.25rem] border border-border p-3 sm:grid-cols-[72px_1fr] sm:gap-4">
              <div className="relative aspect-square overflow-hidden rounded-2xl bg-secondary/35">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : null}
              </div>
              <div className="grid gap-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatMoney(item.price, currency)}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition hover:bg-accent/55 hover:text-foreground"
                    onClick={() => onRemoveItem(item.productId)}
                    aria-label={`Удалить ${item.title} из корзины`}
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 sm:gap-3">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-10 w-10"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity - 1)}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="min-w-6 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-10 w-10"
                    onClick={() => onUpdateQuantity(item.productId, item.quantity + 1)}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <div className="mt-6 rounded-[1.25rem] bg-secondary/35 p-4">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">Итого</span>
          <span className="text-lg font-semibold">{formatMoney(total, currency)}</span>
        </div>
        <CheckoutForm
          shopSlug={shopSlug}
          items={items.map((item) => ({ productId: item.productId, quantity: item.quantity }))}
          disabled={disabled || items.length === 0}
          onSuccess={onCheckoutSuccess}
        />
      </div>
    </aside>
  );
}
