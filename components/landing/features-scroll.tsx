"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
  BarChart3,
  CreditCard,
  Globe,
  MessageCircle,
  Package,
  Palette,
  Repeat2,
  ShoppingCart,
  Smartphone,
  Store,
} from "lucide-react";
import { IconFlower, IconTelegram } from "@/components/icons";
import { type MotionValue, motion, useScroll, useTransform } from "framer-motion";

// ── 8 features ────────────────────────────────────────────────────────────────
const features = [
  {
    icon: Store,
    label: "01",
    title: "Каталог товаров",
    description: "Добавляйте товары с фото, ценами и категориями. Витрина выглядит профессионально с первого дня — без дизайнера.",
    accent: "#1DB97A",
    preview: (
      <div className="grid grid-cols-2 gap-2">
        {[
          { iconColor: "#e879a0", name: "Пионы", price: "3 400 ₽", bg: "#f9e8ee" },
          { iconColor: "#e05252", name: "Розы", price: "2 100 ₽", bg: "#fee2e2" },
          { iconColor: "#d4a017", name: "Подсолнухи", price: "1 800 ₽", bg: "#fef9c3" },
          { iconColor: "#c06090", name: "Тюльпаны", price: "1 500 ₽", bg: "#fce7f3" },
        ].map((item) => (
          <div key={item.name} className="rounded-xl border border-white/6 bg-[#1E2530] p-3">
            <div className="mb-2 flex h-14 items-center justify-center rounded-lg" style={{ background: item.bg + "22" }}>
              <IconFlower className="h-7 w-7" style={{ color: item.iconColor }} />
            </div>
            <p className="text-[11px] font-semibold text-white/75">{item.name}</p>
            <p className="font-mono text-xs font-bold text-emerald-400">{item.price}</p>
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: ShoppingCart,
    label: "02",
    title: "Онлайн-заказы",
    description: "Корзина, выбор адреса, комментарий — весь путь покупателя работает без вашего участия. Заказы приходят готовыми.",
    accent: "#F5A623",
    preview: (
      <div className="space-y-2.5">
        <div className="rounded-xl border border-white/6 bg-[#1E2530] p-4">
          <p className="text-[11px] text-white/35 mb-3">Корзина · 2 товара</p>
          {[
            { name: "Пионовый букет", qty: 1, price: "3 400 ₽" },
            { name: "Открытка", qty: 2, price: "200 ₽" },
          ].map((item) => (
            <div key={item.name} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
              <p className="text-xs text-white/70">{item.name}</p>
              <p className="font-mono text-xs font-bold text-white/85">{item.price}</p>
            </div>
          ))}
          <div className="mt-3 flex items-center justify-between">
            <p className="text-xs font-semibold text-white/50">Итого</p>
            <p className="font-mono text-sm font-bold text-amber-400">3 600 ₽</p>
          </div>
        </div>
        <div className="flex h-9 items-center justify-center rounded-xl text-xs font-semibold text-black" style={{ background: "#F5A623" }}>
          Оформить заказ
        </div>
      </div>
    ),
  },
  {
    icon: MessageCircle,
    label: "03",
    title: "Telegram-интеграция",
    description: "Витрина открывается прямо в Telegram. Клиент никуда не переходит — уведомления о заказах тоже приходят вам в Telegram.",
    accent: "#2AABEE",
    preview: (
      <div className="space-y-2">
        <div className="flex items-center gap-2 rounded-xl border border-white/6 bg-[#1E2530] p-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl" style={{ background: "rgba(42,171,238,0.15)" }}>
              <IconTelegram className="h-4 w-4" style={{ color: "#2AABEE" }} />
            </div>
          <div>
            <p className="text-xs font-semibold text-white/85">Открыть витрину</p>
            <p className="text-[10px] text-white/35">Telegram Web App</p>
          </div>
        </div>
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3">
          <div className="flex items-center gap-1 mb-1">
            <Package className="h-3 w-3 text-emerald-400" />
            <p className="text-[10px] text-emerald-400/70">Новый заказ #183</p>
          </div>
          <p className="text-xs font-semibold text-white/85">Анна К. · Пионовый букет</p>
          <p className="font-mono text-xs text-emerald-400">3 400 ₽</p>
        </div>
        <div className="rounded-xl border border-white/5 bg-[#1E2530] p-3">
          <div className="flex items-center gap-1 mb-1">
            <BarChart3 className="h-3 w-3 text-white/35" />
            <p className="text-[10px] text-white/35">Итоги за день</p>
          </div>
          <p className="text-xs text-white/70">12 заказов · 38 400 ₽</p>
        </div>
      </div>
    ),
  },
  {
    icon: ShoppingCart,
    label: "04",
    title: "Онлайн-оплата",
    description: "Stripe, ЮKassa, перевод на карту — клиент оплачивает сразу при оформлении. Вы получаете деньги автоматически.",
    accent: "#7C5CFC",
    preview: (
      <div className="space-y-3">
        <div className="rounded-xl border border-white/6 bg-[#1E2530] p-4">
          <p className="text-[11px] text-white/35 mb-3">Оплата</p>
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-white/8 bg-[#13161B] p-3">
            <CreditCard className="h-5 w-5 text-white/50" />
            <p className="text-xs text-white/50">•••• •••• •••• 4242</p>
          </div>
          <div className="flex items-center justify-between mb-1">
            <p className="text-xs text-white/45">К оплате</p>
            <p className="font-mono text-sm font-bold text-violet-400">3 600 ₽</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {["Stripe", "ЮKassa", "Карта"].map((m) => (
            <div key={m} className="flex-1 rounded-lg border border-white/8 bg-[#1E2530] py-2 text-center text-[10px] font-medium text-white/40">
              {m}
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    icon: BarChart3,
    label: "05",
    title: "Аналитика",
    description: "Выручка, популярные товары, конверсия — всё в одном дашборде. Принимайте решения на основе данных, а не догадок.",
    accent: "#FF6B6B",
    preview: (
      <div className="space-y-3">
        <div className="flex items-end gap-1 h-20">
          {[40, 55, 45, 70, 60, 80, 95, 75, 88, 100, 92, 110].map((h, i) => (
            <div
              key={i}
              className="flex-1 rounded-sm"
              style={{ background: i === 11 ? "#FF6B6B" : "rgba(255,107,107,0.25)", height: `${h * 0.65}%`, minHeight: 4 }}
            />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-white/6 bg-[#1E2530] p-3">
            <p className="text-[10px] text-white/35">Выручка</p>
            <p className="font-mono text-sm font-bold text-white/85">184К ₽</p>
            <p className="text-[10px] text-red-400">↑ 24%</p>
          </div>
          <div className="rounded-xl border border-white/6 bg-[#1E2530] p-3">
            <p className="text-[10px] text-white/35">Заказов</p>
            <p className="font-mono text-sm font-bold text-white/85">347</p>
            <p className="text-[10px] text-red-400">↑ 18%</p>
          </div>
        </div>
      </div>
    ),
  },
  {
    icon: Repeat2,
    label: "06",
    title: "Управление",
    description: "Статусы заказов, история клиентов, управление ассортиментом — всё в одном дашборде. Работайте с телефона или компьютера.",
    accent: "#1DB97A",
    preview: (
      <div className="space-y-2">
        {[
          { name: "Заказ #241", status: "Новый", color: "#F5A623", customer: "Анна К." },
          { name: "Заказ #240", status: "В работе", color: "#2AABEE", customer: "Дмитрий М." },
          { name: "Заказ #239", status: "Готов", color: "#1DB97A", customer: "Мария О." },
          { name: "Заказ #238", status: "Доставлен", color: "#ffffff30", customer: "Иван П." },
        ].map((order) => (
          <div key={order.name} className="flex items-center justify-between rounded-xl border border-white/5 bg-[#1E2530] px-3 py-2.5">
            <div>
              <p className="text-xs font-semibold text-white/80">{order.name}</p>
              <p className="text-[10px] text-white/35">{order.customer}</p>
            </div>
            <span className="rounded-full px-2.5 py-0.5 text-[10px] font-medium" style={{ background: order.color + "20", color: order.color }}>
              {order.status}
            </span>
          </div>
        ))}
      </div>
    ),
  },
  {
    icon: Palette,
    label: "07",
    title: "Дизайн",
    description: "Цвета, шрифты, обложка — витрина выглядит как ваш бренд. Не как шаблонный конструктор. Изменения видны мгновенно.",
    accent: "#e879a0",
    preview: (
      <div className="space-y-3">
        <div className="rounded-xl border border-white/6 bg-[#1E2530] p-3">
          <p className="text-[10px] text-white/35 mb-2">Акцентный цвет</p>
          <div className="flex gap-2">
            {["#e879a0", "#1DB97A", "#F5A623", "#7C5CFC", "#2AABEE"].map((c) => (
              <div
                key={c}
                className="h-7 w-7 rounded-full"
                style={{ background: c, outline: c === "#e879a0" ? `2px solid ${c}` : "none", outlineOffset: 3 }}
              />
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-pink-500/20 bg-pink-500/5 p-3">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-5 w-5 rounded-full bg-pink-500/30" />
            <p className="text-xs font-semibold" style={{ color: "#e879a0" }}>Витрина Марины</p>
          </div>
          <div className="grid grid-cols-3 gap-1">
            {["#e879a0", "#e05252", "#c06090"].map((color) => (
              <div key={color} className="aspect-square rounded-lg bg-pink-500/10 flex items-center justify-center">
                <IconFlower className="h-5 w-5" style={{ color }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    ),
  },
  {
    icon: Smartphone,
    label: "08",
    title: "Mobile-first",
    description: "90% ваших покупателей — с телефона. Витрина создана именно для мобильного экрана: быстро, удобно, красиво.",
    accent: "#7FDEAC",
    preview: (
      <div className="flex items-end justify-center gap-4">
        {/* Phone */}
        <div className="w-24 rounded-2xl border border-white/10 bg-[#1E2530] p-1.5 shadow-[0_20px_60px_rgba(0,0,0,0.5)]">
          <div className="rounded-xl bg-[#13161B] p-2">
            <div className="mb-1.5 h-2 w-12 rounded-full bg-emerald-500/30" />
            <div className="grid grid-cols-2 gap-1">
              {["#e879a0", "#e05252", "#d4a017", "#c06090"].map((color) => (
                <div key={color} className="aspect-square rounded bg-white/5 flex items-center justify-center">
                  <IconFlower className="h-3 w-3" style={{ color }} />
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* Tablet */}
        <div className="w-36 rounded-2xl border border-emerald-500/20 bg-[#1E2530] p-2 shadow-[0_20px_60px_rgba(29,185,122,0.12)]">
          <div className="rounded-xl bg-[#13161B] p-2">
            <div className="mb-1.5 h-2 w-20 rounded-full bg-emerald-500/30" />
            <div className="grid grid-cols-3 gap-1">
              {["#e879a0", "#e05252", "#d4a017", "#c06090", "#d48a72", "#7db96f"].map((color) => (
                <div key={color} className="aspect-square rounded bg-white/5 flex items-center justify-center">
                  <IconFlower className="h-3 w-3" style={{ color }} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    ),
  },
];

// ── Left indicator per card ───────────────────────────────────────────────────
function CardIndicator({
  progress,
  start,
  end,
  label,
  accent,
}: {
  progress: MotionValue<number>;
  start: number;
  end: number;
  label: string;
  accent: string;
}) {
  const opacity = useTransform(
    progress,
    [start, start + 0.04, end - 0.04, end],
    [0.18, 1, 1, 0.18],
  );
  const scaleX = useTransform(
    progress,
    [start, start + 0.04, end - 0.04, end],
    [0.4, 1, 1, 0.4],
  );

  return (
    <div className="flex items-center gap-3">
      <div className="relative h-px w-12 overflow-hidden rounded-full bg-white/10">
        <motion.div
          className="absolute inset-y-0 left-0 h-full w-full origin-left rounded-full"
          style={{ background: accent, scaleX, opacity }}
        />
      </div>
      <motion.span
        className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em]"
        style={{ color: accent, opacity }}
      >
        {label}
      </motion.span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function FeaturesScroll() {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const [dx, setDx] = useState(0);

  // Measure exact scroll distance — recalculates on resize
  useLayoutEffect(() => {
    function measure() {
      if (!trackRef.current || !outerRef.current) return;
      const dist = trackRef.current.scrollWidth - outerRef.current.offsetWidth;
      setDx(Math.max(0, dist));
    }
    measure();
    const ro = new ResizeObserver(measure);
    if (trackRef.current)  ro.observe(trackRef.current);
    if (outerRef.current)  ro.observe(outerRef.current);
    return () => ro.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const x = useTransform(scrollYProgress, [0.04, 0.96], [0, -dx]);
  const step = 1 / features.length;

  return (
    <div id="features">
      {/* ── Desktop: pinned horizontal ──────────────────────────────────── */}
      <section
        ref={sectionRef}
        aria-labelledby="features-heading"
        className="relative hidden lg:block"
        style={{ height: "900vh", background: "var(--space-900)" }}
      >
        <motion.div
          className="absolute inset-x-0 top-0 z-20 h-px origin-left"
          style={{ background: "var(--emerald)", scaleX: scrollYProgress }}
        />

        <div className="sticky top-0 h-screen overflow-hidden">
          <div className="container flex h-full items-center">
            <div className="grid w-full items-center gap-12 grid-cols-[260px_1fr] xl:grid-cols-[300px_1fr]">

              {/* Left: heading + indicators */}
              <div className="space-y-5">
                <div>
                  <p className="section-kicker">возможности</p>
                  <h2
                    id="features-heading"
                    className="mt-5 font-display text-4xl font-normal leading-tight text-white xl:text-5xl"
                  >
                    Всё готово к работе
                  </h2>
                  <p className="mt-3 text-sm leading-6 text-white/35">
                    Прокрутите, чтобы изучить все возможности
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  {features.map((f, i) => (
                    <CardIndicator
                      key={f.label}
                      progress={scrollYProgress}
                      start={i * step}
                      end={(i + 1) * step}
                      label={f.label}
                      accent={f.accent}
                    />
                  ))}
                </div>
              </div>

              {/* Right: horizontally scrolling cards */}
              <div ref={outerRef} className="overflow-hidden">
                <motion.div
                  ref={trackRef}
                  style={{ x }}
                  className="flex gap-5 will-change-transform"
                >
                  {features.map((feature) => (
                    <div
                      key={feature.title}
                      className="shimmer-hover flex-shrink-0"
                      style={{ minWidth: "min(640px,62vw)" }}
                    >
                      <div className="grain relative h-[520px] overflow-hidden rounded-3xl border border-white/6 bg-[#161A20] p-8">
                        {/* Accent glow */}
                        <div
                          className="absolute -right-12 -top-12 h-40 w-40 rounded-full blur-3xl"
                          style={{ background: feature.accent + "18" }}
                        />

                        <div className="relative grid h-full grid-rows-[1fr_auto]">
                          {/* Preview area */}
                          <div className="flex items-center justify-center overflow-hidden">
                            <div className="w-full max-w-[280px]">
                              {feature.preview}
                            </div>
                          </div>

                          {/* Text */}
                          <div>
                            <div className="mb-4 flex items-center gap-3">
                              <div
                                className="flex h-10 w-10 items-center justify-center rounded-2xl"
                                style={{ background: feature.accent + "18" }}
                              >
                                <feature.icon className="h-5 w-5" style={{ color: feature.accent }} />
                              </div>
                              <span
                                className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em]"
                                style={{ color: feature.accent }}
                              >
                                {feature.label}
                              </span>
                            </div>
                            <h3 className="text-2xl font-semibold leading-tight text-white xl:text-3xl">
                              {feature.title}
                            </h3>
                            <p className="mt-3 text-sm leading-7 text-white/45">
                              {feature.description}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Mobile: vertical 2-col grid ─────────────────────────────────── */}
      <section
        aria-labelledby="features-heading-mobile"
        className="py-16 lg:hidden"
        style={{ background: "var(--space-900)" }}
      >
        <div className="container">
          <div className="mb-10">
            <p className="section-kicker">возможности</p>
            <h2
              id="features-heading-mobile"
              className="mt-5 font-display text-4xl font-normal leading-tight text-white"
            >
              Всё готово к работе
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="shimmer-hover grain relative overflow-hidden rounded-2xl border border-white/6 bg-[#161A20] p-5"
              >
                <div
                  className="absolute -right-8 -top-8 h-24 w-24 rounded-full blur-2xl"
                  style={{ background: feature.accent + "15" }}
                />
                <div
                  className="relative mb-4 flex h-9 w-9 items-center justify-center rounded-xl"
                  style={{ background: feature.accent + "18" }}
                >
                  <feature.icon className="h-4.5 w-4.5" style={{ color: feature.accent }} />
                </div>
                <p
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
                  style={{ color: feature.accent }}
                >
                  {feature.label}
                </p>
                <h3 className="mt-2 text-lg font-semibold leading-tight text-white">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-white/40">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
