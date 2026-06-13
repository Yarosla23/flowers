"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  Filter,
  MessageCircle,
  RotateCcw,
  Search,
  SearchX,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from "lucide-react";

import { CartPanel } from "@/components/storefront/cart-panel";
import { ProductCard } from "@/components/storefront/product-card";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/hooks/use-cart";
import { canAcceptOrders, isBillingDemoMode } from "@/lib/billing";
import { cn, formatMoney } from "@/lib/utils";
import type { Category, ProductWithCategory, ShopWithSettings } from "@/types/domain";

type OfferFilter = "all" | "products" | "services" | "sweets";
type StockFilter = "all" | "available" | "out";
type SortFilter = "featured" | "price_asc" | "price_desc" | "name_asc";
type PricePreset = {
  label: string;
  min?: number;
  max?: number;
};
type PriceRange = {
  min: number;
  max: number;
};

const offerOptions: Array<{ value: OfferFilter; label: string }> = [
  { value: "all", label: "Все" },
  { value: "products", label: "Товары" },
  { value: "services", label: "Услуги" },
  { value: "sweets", label: "Сладости" },
];

const stockOptions: Array<{ value: StockFilter; label: string }> = [
  { value: "all", label: "Все" },
  { value: "available", label: "В наличии" },
  { value: "out", label: "Нет в наличии" },
];

const sortOptions: Array<{ value: SortFilter; label: string }> = [
  { value: "featured", label: "Сначала рекомендуемые" },
  { value: "price_asc", label: "Цена по возрастанию" },
  { value: "price_desc", label: "Цена по убыванию" },
  { value: "name_asc", label: "По алфавиту" },
];

const pricePresetOptions: PricePreset[] = [
  { label: "До 1 000", max: 1000 },
  { label: "1 000-5 000", min: 1000, max: 5000 },
  { label: "5 000-10 000", min: 5000, max: 10000 },
  { label: "От 10 000", min: 10000 },
];

function resolveOfferFilter(product: ProductWithCategory): OfferFilter {
  if (product.isFood) {
    return "sweets";
  }

  const serviceKeywords = ["услуг", "мастер", "маникюр", "стриж", "ремонт", "выезд", "курс", "урок"];
  const text = `${product.title ?? ""} ${product.shortDescription ?? ""} ${product.description ?? ""}`.toLowerCase();
  if (serviceKeywords.some((keyword) => text.includes(keyword))) {
    return "services";
  }

  return "products";
}

function getProductsLabel(count: number) {
  if (count === 1) {
    return "позиция";
  }
  if (count > 1 && count < 5) {
    return "позиции";
  }
  return "позиций";
}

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
  const settings = shop.settings;
  const subscription = shop.subscription;
  const currency = settings?.currency ?? "RUB";
  const demoMode = isBillingDemoMode();
  const orderingDisabled = !canAcceptOrders({
    checkoutEnabled: settings?.checkoutEnabled,
    subscriptionStatus: subscription?.status,
  });
  const priceBounds = useMemo(() => {
    const prices = products.map((product) => Number(product.price)).filter(Number.isFinite);
    if (prices.length === 0) {
      return { min: 0, max: 0 };
    }

    return {
      min: Math.floor(Math.min(...prices)),
      max: Math.ceil(Math.max(...prices)),
    };
  }, [products]);

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [offerFilter, setOfferFilter] = useState<OfferFilter>("all");
  const [sortFilter, setSortFilter] = useState<SortFilter>("featured");
  const [priceRange, setPriceRange] = useState<PriceRange>(() => ({
    min: priceBounds.min,
    max: priceBounds.max,
  }));
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 220);

    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!filtersOpen) {
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [filtersOpen]);

  const normalizedSearchQuery = debouncedSearchQuery.trim().toLowerCase();
  const normalizedLiveSearchQuery = searchQuery.trim().toLowerCase();

  const priceStep = useMemo(() => {
    const spread = priceBounds.max - priceBounds.min;
    if (spread <= 2000) {
      return 50;
    }
    if (spread <= 20000) {
      return 100;
    }
    return 500;
  }, [priceBounds.max, priceBounds.min]);

  const searchSuggestions = useMemo(() => {
    if (normalizedLiveSearchQuery.length < 2) {
      return [];
    }

    const productMatches = products
      .filter((product) =>
        [product.title, product.shortDescription, product.category?.title ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(normalizedLiveSearchQuery),
      )
      .slice(0, 4)
      .map((product) => ({
        id: `product-${product.id}`,
        label: product.title,
        meta: product.category?.title ?? "Товар",
        onSelect: () => {
          setSearchQuery(product.title);
          setDebouncedSearchQuery(product.title);
          setSuggestionsOpen(false);
        },
      }));

    const categoryMatches = categories
      .filter((category) => category.title.toLowerCase().includes(normalizedLiveSearchQuery))
      .slice(0, 3)
      .map((category) => ({
        id: `category-${category.id}`,
        label: category.title,
        meta: "Категория",
        onSelect: () => {
          setSearchQuery("");
          setDebouncedSearchQuery("");
          setActiveCategory(category.slug);
          setSuggestionsOpen(false);
        },
      }));

    return [...productMatches, ...categoryMatches].slice(0, 6);
  }, [categories, normalizedLiveSearchQuery, products]);

  const filteredProducts = useMemo(() => {
    const byFilters = products.filter((product) => {
      if (activeCategory !== "all" && product.category?.slug !== activeCategory) {
        return false;
      }

      if (stockFilter === "available" && product.stockStatus === "out_of_stock") {
        return false;
      }
      if (stockFilter === "out" && product.stockStatus !== "out_of_stock") {
        return false;
      }

      if (offerFilter !== "all") {
        const resolved = resolveOfferFilter(product);
        if (resolved !== offerFilter) {
          return false;
        }
      }

      if (Number(product.price) < priceRange.min) {
        return false;
      }

      if (Number(product.price) > priceRange.max) {
        return false;
      }

      if (normalizedSearchQuery.length > 0) {
        const searchSource = [
          product.title,
          product.shortDescription,
          product.description,
          product.category?.title ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!searchSource.includes(normalizedSearchQuery)) {
          return false;
        }
      }

      return true;
    });

    return byFilters.sort((a, b) => {
      if (sortFilter === "price_asc") {
        return Number(a.price) - Number(b.price);
      }
      if (sortFilter === "price_desc") {
        return Number(b.price) - Number(a.price);
      }
      if (sortFilter === "name_asc") {
        return a.title.localeCompare(b.title, "ru");
      }

      if (a.featured !== b.featured) {
        return a.featured ? -1 : 1;
      }
      return b.createdAt.getTime() - a.createdAt.getTime();
    });
  }, [
    activeCategory,
    normalizedSearchQuery,
    offerFilter,
    priceRange.max,
    priceRange.min,
    products,
    sortFilter,
    stockFilter,
  ]);

  const stats = useMemo(() => {
    const available = products.filter((product) => product.stockStatus !== "out_of_stock").length;
    const services = products.filter((product) => resolveOfferFilter(product) === "services").length;
    return { total: products.length, available, services };
  }, [products]);

  const normalizePriceRange = (nextMin: number, nextMax: number): PriceRange => {
    const boundedMin = Math.max(priceBounds.min, Math.min(nextMin, priceBounds.max));
    const boundedMax = Math.max(priceBounds.min, Math.min(nextMax, priceBounds.max));
    return {
      min: Math.min(boundedMin, boundedMax),
      max: Math.max(boundedMin, boundedMax),
    };
  };

  const setRangeMin = (nextMin: number) => {
    setPriceRange((current) => {
      const boundedMin = Math.max(priceBounds.min, Math.min(nextMin, current.max));
      return {
        min: boundedMin,
        max: current.max,
      };
    });
  };

  const setRangeMax = (nextMax: number) => {
    setPriceRange((current) => {
      const boundedMax = Math.min(priceBounds.max, Math.max(nextMax, current.min));
      return {
        min: current.min,
        max: boundedMax,
      };
    });
  };

  const resetFilters = () => {
    setSearchQuery("");
    setDebouncedSearchQuery("");
    setActiveCategory("all");
    setStockFilter("all");
    setOfferFilter("all");
    setSortFilter("featured");
    setPriceRange({ min: priceBounds.min, max: priceBounds.max });
    setSuggestionsOpen(false);
  };

  const applyPricePreset = (preset: PricePreset) => {
    setPriceRange(normalizePriceRange(preset.min ?? priceBounds.min, preset.max ?? priceBounds.max));
  };

  const hasPriceFilter = priceRange.min > priceBounds.min || priceRange.max < priceBounds.max;
  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    activeCategory !== "all" ||
    stockFilter !== "all" ||
    offerFilter !== "all" ||
    sortFilter !== "featured" ||
    hasPriceFilter;

  const selectedCategoryTitle =
    activeCategory === "all"
      ? null
      : categories.find((category) => category.slug === activeCategory)?.title ?? "Категория";

  const priceFilterLabel = hasPriceFilter
    ? `от ${formatMoney(priceRange.min, currency)} до ${formatMoney(priceRange.max, currency)}`
    : null;
  const activeFiltersCount = [
    searchQuery.trim() !== "",
    activeCategory !== "all",
    stockFilter !== "all",
    offerFilter !== "all",
    sortFilter !== "featured",
    hasPriceFilter,
  ].filter(Boolean).length;

  const activeChipClass =
    "inline-flex min-h-9 items-center gap-1.5 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary sm:text-sm";
  const filterSelectClass =
    "h-11 w-full rounded-2xl border border-border bg-white/92 px-3 text-sm font-semibold shadow-sm focus:outline-none focus:ring-2 focus:ring-ring";

  const filterControls = (
    <div className="grid gap-4 rounded-[1.15rem] border border-border/70 bg-white/74 p-3 sm:p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <label className="grid gap-1.5 text-sm font-medium">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Категория</span>
          <select
            value={activeCategory}
            onChange={(event) => setActiveCategory(event.target.value)}
            className={filterSelectClass}
          >
            <option value="all">Все категории</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.title}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-medium">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Тип</span>
          <select
            value={offerFilter}
            onChange={(event) => setOfferFilter(event.target.value as OfferFilter)}
            className={filterSelectClass}
          >
            {offerOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-medium">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Наличие</span>
          <select
            value={stockFilter}
            onChange={(event) => setStockFilter(event.target.value as StockFilter)}
            className={filterSelectClass}
          >
            {stockOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="grid gap-1.5 text-sm font-medium">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Сортировка</span>
          <select
            value={sortFilter}
            onChange={(event) => setSortFilter(event.target.value as SortFilter)}
            className={filterSelectClass}
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid gap-3 rounded-[1rem] border border-border/70 bg-white/88 p-3 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Цена</p>
          <p className="text-sm font-semibold">
            {formatMoney(priceRange.min, currency)} - {formatMoney(priceRange.max, currency)}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            От
            <input
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              step={priceStep}
              value={priceRange.min}
              onChange={(event) => setRangeMin(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
              aria-label="Минимальная цена"
            />
          </label>
          <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">
            До
            <input
              type="range"
              min={priceBounds.min}
              max={priceBounds.max}
              step={priceStep}
              value={priceRange.max}
              onChange={(event) => setRangeMax(Number(event.target.value))}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-muted accent-primary"
              aria-label="Максимальная цена"
            />
          </label>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {pricePresetOptions.map((preset) => {
            const presetRange = normalizePriceRange(
              preset.min ?? priceBounds.min,
              preset.max ?? priceBounds.max,
            );
            const presetActive =
              priceRange.min === presetRange.min && priceRange.max === presetRange.max;

            return (
              <button
                key={preset.label}
                type="button"
                aria-pressed={presetActive}
                onClick={() => applyPricePreset(preset)}
                className={cn(
                  "min-h-9 shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                  presetActive
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-white/84 hover:bg-accent/50",
                )}
              >
                {preset.label}
              </button>
            );
          })}
          {hasPriceFilter ? (
            <button
              type="button"
              onClick={() => setPriceRange({ min: priceBounds.min, max: priceBounds.max })}
              className="min-h-9 shrink-0 rounded-full border border-border bg-white/84 px-3 py-1.5 text-xs font-semibold transition hover:bg-accent/50"
            >
              Сбросить цену
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );

  const activeFilterChips = hasActiveFilters ? (
    <div className="flex flex-wrap items-center gap-2">
      {searchQuery.trim() !== "" ? (
        <button
          type="button"
          className={activeChipClass}
          onClick={() => {
            setSearchQuery("");
            setDebouncedSearchQuery("");
          }}
        >
          Поиск: {searchQuery}
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {selectedCategoryTitle ? (
        <button type="button" className={activeChipClass} onClick={() => setActiveCategory("all")}>
          {selectedCategoryTitle}
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {priceFilterLabel ? (
        <button
          type="button"
          className={activeChipClass}
          onClick={() => setPriceRange({ min: priceBounds.min, max: priceBounds.max })}
        >
          Цена: {priceFilterLabel}
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {stockFilter !== "all" ? (
        <button type="button" className={activeChipClass} onClick={() => setStockFilter("all")}>
          {stockOptions.find((option) => option.value === stockFilter)?.label}
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {offerFilter !== "all" ? (
        <button type="button" className={activeChipClass} onClick={() => setOfferFilter("all")}>
          {offerOptions.find((option) => option.value === offerFilter)?.label}
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
      {sortFilter !== "featured" ? (
        <button type="button" className={activeChipClass} onClick={() => setSortFilter("featured")}>
          {sortOptions.find((option) => option.value === sortFilter)?.label}
          <X className="h-3.5 w-3.5" />
        </button>
      ) : null}
      <Button type="button" variant="ghost" size="sm" className="min-h-9 rounded-full" onClick={resetFilters}>
        Сбросить все
      </Button>
    </div>
  ) : null;

  return (
    <div className="grid gap-7 lg:grid-cols-[1fr_360px]">
      <div className="grid gap-6">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/85 bg-[linear-gradient(140deg,rgba(248,237,244,0.9)_0%,rgba(242,249,240,0.9)_58%,rgba(255,252,250,0.95)_100%)] p-6 shadow-[0_28px_80px_rgba(187,157,153,0.14)] sm:p-8">
          <div className="pointer-events-none absolute -right-12 -top-16 h-44 w-44 rounded-full bg-primary/10 blur-2xl" />
          <div className="pointer-events-none absolute -left-10 bottom-0 h-32 w-40 rounded-full bg-accent/30 blur-2xl" />
          <div className="relative max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              {shop.logoUrl ? (
                <div className="relative h-14 w-14 overflow-hidden rounded-[1rem] border border-white/80 bg-white shadow-sm">
                  <Image src={shop.logoUrl} alt={shop.name} fill className="object-cover" />
                </div>
              ) : null}
              <Badge variant="outline" className="bg-white/90">
                {shop.city}
              </Badge>
              <Badge variant="outline" className="bg-white/90">
                {stats.total} {getProductsLabel(stats.total)}
              </Badge>
            </div>

            <h1 className="font-display text-4xl font-semibold leading-[0.95] text-balance sm:text-5xl md:text-6xl">
              {settings?.heroTitle ?? `Витрина ${shop.name}`}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {settings?.heroSubtitle ??
                "Современный каталог товаров и услуг с быстрым оформлением и удобной навигацией."}
            </p>

            <div className="flex flex-wrap gap-3">
              <Button
                type="button"
                onClick={() => {
                  const catalog = document.getElementById("catalog");
                  catalog?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Смотреть каталог
              </Button>
              {settings?.telegramHandle ? (
                <a
                  href={`https://t.me/${settings.telegramHandle.replace("@", "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className={cn(buttonVariants({ variant: "outline" }), "inline-flex gap-2 bg-white/90")}
                >
                  <MessageCircle className="h-4 w-4" />
                  Написать в Telegram
                </a>
              ) : null}
            </div>
          </div>
        </section>

        <section className="sticky top-0 z-40 -mx-4 border-y border-white/85 bg-background/88 px-4 py-3 shadow-[0_12px_34px_rgba(186,154,151,0.1)] backdrop-blur-xl sm:top-4 sm:mx-0 sm:rounded-[1.45rem] sm:border sm:bg-white/88 sm:p-4">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setSuggestionsOpen(true);
                }}
                onFocus={() => setSuggestionsOpen(true)}
                onBlur={() => {
                  window.setTimeout(() => setSuggestionsOpen(false), 120);
                }}
                placeholder="Поиск по товарам"
                className="h-12 rounded-full bg-white/96 pl-10 pr-10 text-base sm:text-sm"
              />
              {searchQuery ? (
                <button
                  type="button"
                  aria-label="Очистить поиск"
                  className="absolute right-3 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-accent/60"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setSearchQuery("");
                    setDebouncedSearchQuery("");
                  }}
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
              {suggestionsOpen && searchSuggestions.length > 0 ? (
                <div className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-50 overflow-hidden rounded-[1.15rem] border border-border bg-white shadow-[0_18px_54px_rgba(46,36,31,0.14)]">
                  {searchSuggestions.map((suggestion) => (
                    <button
                      key={suggestion.id}
                      type="button"
                      className="flex min-h-12 w-full items-center justify-between gap-3 px-4 text-left transition hover:bg-accent/45"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={suggestion.onSelect}
                    >
                      <span className="truncate text-sm font-semibold">{suggestion.label}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{suggestion.meta}</span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              className="relative h-12 w-12 shrink-0 sm:hidden"
              onClick={() => setFiltersOpen(true)}
              aria-label="Открыть фильтры"
            >
              <SlidersHorizontal className="h-5 w-5" />
              {activeFiltersCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1 text-[0.68rem] font-semibold text-primary-foreground">
                  {activeFiltersCount}
                </span>
              ) : null}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="hidden h-10 rounded-full px-4 sm:inline-flex"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
            >
              <RotateCcw className="mr-1.5 h-4 w-4" />
              Сбросить все
            </Button>
          </div>

          <div className="mt-4 hidden sm:block">{filterControls}</div>
          <div className="mt-3">{activeFilterChips}</div>
        </section>

        {filtersOpen ? (
          <div className="fixed inset-0 z-50 sm:hidden" role="dialog" aria-modal="true" aria-label="Фильтры каталога">
            <button
              type="button"
              className="absolute inset-0 bg-foreground/28 backdrop-blur-[2px]"
              aria-label="Закрыть фильтры"
              onClick={() => setFiltersOpen(false)}
            />
            <div className="absolute inset-x-0 bottom-0 flex max-h-[86vh] flex-col overflow-hidden rounded-t-[1.5rem] border border-white/85 bg-background shadow-[0_-18px_60px_rgba(46,36,31,0.18)]">
              <div className="flex items-center justify-between border-b border-border/70 px-4 py-3">
                <div>
                  <p className="text-sm font-semibold">Фильтры</p>
                  <p className="text-xs text-muted-foreground">
                    Найдено {filteredProducts.length} {getProductsLabel(filteredProducts.length)}
                  </p>
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => setFiltersOpen(false)} aria-label="Закрыть">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <div className="grid gap-5 overflow-y-auto px-4 py-4 pb-24">
                {filterControls}
                {activeFilterChips}
              </div>
              <div className="absolute inset-x-0 bottom-0 border-t border-border/70 bg-background/96 p-4 backdrop-blur">
                <Button type="button" className="h-12 w-full" onClick={() => setFiltersOpen(false)}>
                  Показать {filteredProducts.length} {getProductsLabel(filteredProducts.length)}
                </Button>
              </div>
            </div>
          </div>
        ) : null}

        <section className="hidden gap-3 sm:grid sm:grid-cols-3">
          <div className="rounded-[1.25rem] border border-white/85 bg-white/86 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Всего</p>
            <p className="mt-2 font-display text-4xl font-semibold">{stats.total}</p>
          </div>
          <div className="rounded-[1.25rem] border border-white/85 bg-white/86 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Доступно</p>
            <p className="mt-2 font-display text-4xl font-semibold">{stats.available}</p>
          </div>
          <div className="rounded-[1.25rem] border border-white/85 bg-white/86 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Услуг</p>
            <p className="mt-2 font-display text-4xl font-semibold">{stats.services}</p>
          </div>
        </section>

        <section className="lg:hidden rounded-[1.4rem] border border-white/85 bg-white/88 p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Корзина</p>
              <p className="text-sm text-muted-foreground">
                {cart.itemCount} {getProductsLabel(cart.itemCount)} • {formatMoney(cart.total, currency)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => {
                const cartElement = document.getElementById("cart-panel");
                cartElement?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              <ShoppingBag className="mr-1.5 h-4 w-4" />
              К корзине
            </Button>
          </div>
        </section>

        {demoMode ? (
          <section className="rounded-[1.4rem] border border-primary/25 bg-primary/5 p-4 text-sm text-foreground">
            Демо-режим активен: витрина и оформление заказов работают без оплаченной подписки.
          </section>
        ) : null}

        {orderingDisabled ? (
          <section className="rounded-[1.4rem] border border-destructive/25 bg-destructive/5 p-4 text-sm text-destructive">
            Новые заказы временно отключены: подписка неактивна или прием заказов поставлен на паузу.
          </section>
        ) : null}

        <section className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">Каталог</p>
            <h2 className="mt-1 font-display text-4xl font-semibold leading-[0.96]">
              {activeCategory === "all"
                ? "Все позиции витрины"
                : categories.find((category) => category.slug === activeCategory)?.title ?? "Подборка"}
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/85 bg-white/88 px-4 py-2 text-sm text-muted-foreground">
            <Filter className="h-4 w-4" />
            Найдено: {filteredProducts.length} {getProductsLabel(filteredProducts.length)}
          </div>
        </section>

        <section id="catalog" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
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
            ))
          ) : (
            <div className="rounded-[1.5rem] border border-dashed border-border bg-white/86 p-8 text-center sm:col-span-2 xl:col-span-3">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <SearchX className="h-5 w-5" />
              </div>
              <p className="mt-4 font-semibold">Ничего не найдено</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Попробуйте убрать часть фильтров, расширить диапазон цены или проверить поисковый запрос.
              </p>
              <div className="mt-4">
                <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={resetFilters}>
                  <RotateCcw className="mr-1.5 h-4 w-4" />
                  Сбросить фильтры
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>

      <div id="cart-panel" className="lg:sticky lg:top-24 lg:self-start">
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
