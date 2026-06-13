"use client";

import { useRef } from "react";
import { type MotionValue, motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import { IconFlower, IconTelegram } from "@/components/icons";

// ── Acts definition ───────────────────────────────────────────────────────────
const ACTS = [
  {
    range: [0, 0.18] as [number, number],
    label: "01",
    title: "Начните\nс нуля",
    sub: "Пустая витрина — это только начало. Регистрация за 30 секунд.",
    color: "#1DB97A",
  },
  {
    range: [0.18, 0.36] as [number, number],
    label: "02",
    title: "Добавьте\nтовары",
    sub: "Фото, название, цена — каждый товар появляется на витрине мгновенно.",
    color: "#F5A623",
  },
  {
    range: [0.36, 0.54] as [number, number],
    label: "03",
    title: "Выберите\nстиль",
    sub: "Настройте цвета и шрифты. Витрина выглядит так, как вы хотите.",
    color: "#7C5CFC",
  },
  {
    range: [0.54, 0.72] as [number, number],
    label: "04",
    title: "Поделитесь\nссылкой",
    sub: "Один URL — и витрина открывается в Telegram и браузере.",
    color: "#2AABEE",
  },
  {
    range: [0.72, 0.88] as [number, number],
    label: "05",
    title: "Первый\nзаказ",
    sub: "Уведомление прилетает в Telegram. Счётчик продаж начинает расти.",
    color: "#FF6B6B",
  },
  {
    range: [0.88, 1.0] as [number, number],
    label: "06",
    title: "Бизнес\nработает",
    sub: "Заказы поступают круглосуточно. Вы управляете из дашборда.",
    color: "#1DB97A",
  },
];

// ── Phone screen states per act ───────────────────────────────────────────────
function PhoneScreen({ act }: { act: number }) {
  if (act === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
        <div className="h-16 w-16 rounded-2xl border-2 border-dashed border-white/15 bg-white/3 flex items-center justify-center">
          <span className="text-3xl opacity-30">+</span>
        </div>
        <div className="space-y-2 w-full">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-3 rounded-full bg-white/5" style={{ width: `${70 - i * 15}%` }} />
          ))}
        </div>
        <p className="text-center text-xs text-white/20">Витрина пуста</p>
      </div>
    );
  }

  if (act === 1) {
    const items = [
      { iconColor: "#e879a0", name: "Пионовый букет", price: "3 400 ₽", color: "#f9e8ee" },
      { iconColor: "#e05252", name: "Красные розы", price: "2 100 ₽", color: "#fee2e2" },
      { iconColor: "#d4a017", name: "Подсолнухи", price: "1 800 ₽", color: "#fef9c3" },
    ];
    return (
      <div className="grid grid-cols-2 gap-2 p-3">
        {items.map((item, i) => (
          <motion.div
            key={item.name}
            className={`rounded-xl border border-white/8 bg-[#1a1f28] p-3 ${i === 2 ? "col-span-2" : ""}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.12, duration: 0.4 }}
          >
            <div className="mb-2 flex h-14 items-center justify-center rounded-lg" style={{ background: item.color + "22" }}>
              <IconFlower className="h-6 w-6" style={{ color: item.iconColor }} />
            </div>
            <p className="text-[10px] font-semibold text-white/80">{item.name}</p>
            <p className="font-mono text-xs font-bold text-emerald-400">{item.price}</p>
          </motion.div>
        ))}
      </div>
    );
  }

  if (act === 2) {
    const themes = [
      { name: "Розовый сад", bg: "#f9e8ee", accent: "#e879a0" },
      { name: "Лесная зелень", bg: "#e8f5e9", accent: "#2e7d32" },
      { name: "Ночной рынок", bg: "#1a1f28", accent: "#7C5CFC" },
    ];
    return (
      <div className="flex flex-col gap-2 p-3">
        <p className="text-[11px] text-white/40">Выберите тему витрины</p>
        {themes.map((theme, i) => (
          <motion.div
            key={theme.name}
            className="flex items-center gap-3 rounded-xl border p-2.5 cursor-pointer"
            style={{ borderColor: i === 1 ? theme.accent + "60" : "rgba(255,255,255,0.06)", background: i === 1 ? theme.bg + "18" : "transparent" }}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, duration: 0.35 }}
          >
            <div className="h-8 w-8 rounded-lg" style={{ background: theme.bg + "40" }} />
            <p className="text-xs font-medium text-white/70">{theme.name}</p>
            {i === 1 && (
              <div className="ml-auto flex h-4 w-4 items-center justify-center rounded-full" style={{ background: theme.accent }}>
                <span className="text-[8px] text-white">✓</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    );
  }

  if (act === 3) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
        <motion.div
          className="flex h-16 w-16 items-center justify-center rounded-2xl"
          style={{ background: "rgba(42,171,238,0.15)" }}
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <IconTelegram className="h-8 w-8" style={{ color: "#2AABEE" }} />
        </motion.div>
        <div className="rounded-2xl border border-white/8 bg-[#1a1f28] p-4 w-full">
          <p className="text-[10px] text-white/40 mb-1">Ссылка на витрину</p>
          <p className="font-mono text-xs text-white/80 break-all">vitrina.app/цветы-марины</p>
        </div>
        <p className="text-xs text-center text-white/30">Поделитесь ссылкой в Telegram, Instagram или через QR</p>
      </div>
    );
  }

  if (act === 4) {
    return (
      <div className="flex flex-col gap-2 p-4">
        <p className="text-[10px] text-white/35 mb-1">Заказы · сегодня</p>
        {[
          { name: "Анна К.", item: "Пионовый букет", price: "3 400", time: "только что", status: "Новый" },
          { name: "Дмитрий", item: "Красные розы", price: "2 100", time: "5 мин", status: "В работе" },
          { name: "Мария О.", item: "Подсолнухи", price: "1 800", time: "12 мин", status: "Готов" },
        ].map((order, i) => (
          <motion.div
            key={order.name}
            className="flex items-center justify-between rounded-xl border border-white/6 bg-[#1a1f28] px-3 py-2.5"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15, duration: 0.4 }}
          >
            <div>
              <p className="text-xs font-semibold text-white/80">{order.name}</p>
              <p className="text-[10px] text-white/35">{order.item}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-xs font-bold text-emerald-400">{order.price} ₽</p>
              <p className="text-[10px] text-white/30">{order.time}</p>
            </div>
          </motion.div>
        ))}
      </div>
    );
  }

  // Act 5 — full store working
  return (
    <div className="flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] text-white/35">Выручка за месяц</p>
          <motion.p
            className="font-mono text-lg font-bold text-emerald-400"
            animate={{ opacity: [0.5, 1] }}
            transition={{ duration: 0.5 }}
          >
            184 300 ₽
          </motion.p>
        </div>
        <div className="flex h-8 items-center gap-1 rounded-full bg-emerald-500/12 px-3">
          <span className="text-[10px] text-emerald-400">↑ 24% к прошлому месяцу</span>
        </div>
      </div>
      {/* Mini bar chart */}
      <div className="flex items-end gap-1.5 h-20">
        {[40, 55, 45, 70, 60, 80, 95, 75, 88, 100, 92, 110].map((h, i) => (
          <motion.div
            key={i}
            className="flex-1 rounded-sm"
            style={{ background: "rgba(29,185,122,0.35)", minHeight: 4 }}
            initial={{ height: 0 }}
            animate={{ height: `${h * 0.7}%` }}
            transition={{ delay: i * 0.04, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-white/6 bg-[#1a1f28] p-3">
          <p className="text-[10px] text-white/35">Заказов</p>
          <p className="font-mono text-sm font-bold text-white/85">347</p>
        </div>
        <div className="rounded-xl border border-white/6 bg-[#1a1f28] p-3">
          <p className="text-[10px] text-white/35">Покупателей</p>
          <p className="font-mono text-sm font-bold text-white/85">203</p>
        </div>
      </div>
    </div>
  );
}

// ── Act indicator (sidebar) ───────────────────────────────────────────────────
function ActIndicator({
  index,
  isActive,
  color,
}: {
  index: number;
  isActive: boolean;
  color: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <motion.div
        className="h-0.5 w-10 rounded-full"
        animate={{ background: isActive ? color : "rgba(255,255,255,0.12)", scaleX: isActive ? 1 : 0.6 }}
        style={{ transformOrigin: "left" }}
        transition={{ duration: 0.3 }}
      />
      <motion.span
        className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em]"
        animate={{ color: isActive ? color : "rgba(255,255,255,0.2)" }}
        transition={{ duration: 0.3 }}
      >
        0{index + 1}
      </motion.span>
    </div>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export function ScrollStory() {
  const sectionRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Current act index (0-5) derived from scroll
  const actIndex = useTransform(scrollYProgress, (v) => {
    for (let i = ACTS.length - 1; i >= 0; i--) {
      if (v >= ACTS[i].range[0]) return i;
    }
    return 0;
  });

  // Progress bar fill
  const progressScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (reduced) {
    // Static fallback: just show all acts in a grid
    return (
      <section className="py-24" style={{ background: "var(--space-950)" }}>
        <div className="container grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {ACTS.map((act) => (
            <div key={act.label} className="rounded-2xl border border-white/8 bg-white/3 p-6">
              <p className="font-mono text-xs font-bold" style={{ color: act.color }}>{act.label}</p>
              <p className="mt-3 font-display text-2xl font-semibold text-white" style={{ whiteSpace: "pre-line" }}>{act.title}</p>
              <p className="mt-2 text-sm leading-6 text-white/45">{act.sub}</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      style={{ height: "600vh", background: "var(--space-950)" }}
    >
      <div className="sticky top-0 h-screen overflow-hidden">
        {/* Progress bar */}
        <motion.div
          className="absolute inset-x-0 top-0 z-20 h-px origin-left"
          style={{ background: "var(--emerald)", scaleX: progressScaleX }}
        />

        <div className="container flex h-full items-center">
          <div className="grid w-full items-center gap-10 lg:grid-cols-[260px_1fr_360px] xl:grid-cols-[280px_1fr_400px]">

            {/* ── Left: act indicators ──────────────────────────── */}
            <div className="hidden space-y-4 lg:block">
              <motion.p
                className="mb-8 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/25"
              >
                как это работает
              </motion.p>
              {ACTS.map((act, i) => (
                <ActIndicatorWrapper key={act.label} index={i} act={act} actIndex={actIndex} />
              ))}
            </div>

            {/* ── Centre: text ──────────────────────────────────── */}
            <ActTextWrapper actIndex={actIndex} />

            {/* ── Right: phone ──────────────────────────────────── */}
            <div className="flex justify-center lg:justify-end">
              <PhoneWrapper actIndex={actIndex} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── Extracted sub-components (Rules of Hooks safe) ────────────────────────────

function ActIndicatorWrapper({
  index,
  act,
  actIndex,
}: {
  index: number;
  act: (typeof ACTS)[number];
  actIndex: MotionValue<number>;
}) {
  return (
    <motion.div
      style={{
        opacity: useTransform(actIndex, (v) => (v === index ? 1 : 0.5)),
      }}
    >
      <ActIndicator index={index} isActive={false} color={act.color} />
    </motion.div>
  );
}

function ActTextWrapper({
  actIndex,
}: {
  actIndex: MotionValue<number>;
}) {
  return (
    <div className="relative min-h-[200px]">
      {ACTS.map((act, i) => (
        <ActTextPanel key={act.label} act={act} index={i} actIndex={actIndex} />
      ))}
    </div>
  );
}

function ActTextPanel({
  act,
  index,
  actIndex,
}: {
  act: (typeof ACTS)[number];
  index: number;
  actIndex: MotionValue<number>;
}) {
  const opacity = useTransform(actIndex, (v) => (v === index ? 1 : 0));
  const y = useTransform(actIndex, (v) => (v === index ? 0 : v > index ? -20 : 20));

  return (
    <motion.div
      style={{ opacity, y, position: index === 0 ? "relative" : "absolute", top: 0, left: 0, width: "100%", pointerEvents: "none" }}
      transition={{ duration: 0.4 }}
    >
      <p className="font-mono text-xs font-bold uppercase tracking-[0.2em]" style={{ color: act.color }}>
        Шаг {act.label}
      </p>
      <h2 className="mt-4 font-display text-[clamp(40px,5vw,68px)] font-normal leading-[1.05] tracking-[-0.03em] text-white" style={{ whiteSpace: "pre-line" }}>
        {act.title}
      </h2>
      <p className="mt-5 max-w-md text-base leading-7 text-white/45 sm:text-lg">
        {act.sub}
      </p>
    </motion.div>
  );
}

function PhoneWrapper({
  actIndex,
}: {
  actIndex: MotionValue<number>;
}) {
  const scale = useTransform(actIndex, (v) => (v === 5 ? 1.04 : 1));
  const glowOpacity = useTransform(actIndex, (v) => (v === 5 ? 0.35 : 0.12));

  return (
    <motion.div style={{ scale }} className="relative">
      {/* Glow behind phone */}
      <motion.div
        className="absolute inset-0 rounded-[36px] blur-3xl"
        style={{ background: "var(--emerald)", opacity: glowOpacity }}
      />

      {/* Phone shell */}
      <div
        className="relative overflow-hidden rounded-[36px] border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.7)]"
        style={{ width: 240, height: 420, background: "#0E1014" }}
      >
        {/* Status bar */}
        <div className="flex items-center justify-between px-5 py-3">
          <span className="text-[10px] font-semibold text-white/30">9:41</span>
          <div className="flex items-center gap-1">
            <div className="h-1.5 w-1.5 rounded-full bg-white/30" />
            <div className="h-1.5 w-1.5 rounded-full bg-white/30" />
            <div className="h-1.5 w-1.5 rounded-full bg-white/30" />
          </div>
        </div>

        {/* Screen content per act */}
        <div className="relative h-[350px]">
          {ACTS.map((_, i) => (
            <PhoneScreenWrapper key={i} index={i} actIndex={actIndex} />
          ))}
        </div>

        {/* Home bar */}
        <div className="absolute bottom-2 left-1/2 h-1 w-16 -translate-x-1/2 rounded-full bg-white/15" />
      </div>
    </motion.div>
  );
}

function PhoneScreenWrapper({
  index,
  actIndex,
}: {
  index: number;
  actIndex: MotionValue<number>;
}) {
  const opacity = useTransform(actIndex, (v) => (v === index ? 1 : 0));

  return (
    <motion.div
      style={{ opacity, position: index === 0 ? "relative" : "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
    >
      <PhoneScreen act={index} />
    </motion.div>
  );
}
