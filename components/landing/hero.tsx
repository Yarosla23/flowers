"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Package, Star } from "lucide-react";
import { type Variants, AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  IconCake,
  IconCandle,
  IconCupcake,
  IconFlower,
  IconLeaf,
  IconRing,
  IconTelegram,
} from "@/components/icons";

// ── Business types cycling in the subtitle ───────────────────────────────────
const BUSINESS_TYPES = [
  "цветочного магазина",
  "кондитерской",
  "украшений ручной работы",
  "фермерских продуктов",
  "авторских товаров",
];

// ── Floating background UI fragments ─────────────────────────────────────────
const BG_CARDS = [
  { Icon: IconFlower,  iconColor: "#e879a0", name: "Пионовый букет",    price: "3 400 ₽", x: "8%",  y: "18%", rot: -8, delay: 0,   size: "sm" },
  { Icon: IconCake,    iconColor: "#2e7d32", name: "Торт «Фисташка»",   price: "2 800 ₽", x: "78%", y: "12%", rot: 6,  delay: 0.4, size: "sm" },
  { Icon: IconRing,    iconColor: "#5c6bc0", name: "Серебряное кольцо", price: "4 200 ₽", x: "88%", y: "54%", rot: -4, delay: 0.8, size: "sm" },
  { Icon: IconCandle,  iconColor: "#d4a017", name: "Соевая свеча",      price: "890 ₽",   x: "5%",  y: "68%", rot: 7,  delay: 0.2, size: "xs" },
  { Icon: IconCupcake, iconColor: "#d86f9e", name: "Капкейк набор",     price: "1 200 ₽", x: "72%", y: "80%", rot: -5, delay: 1.0, size: "xs" },
  { Icon: IconLeaf,    iconColor: "#4caf50", name: "Эко-корзина",       price: "2 100 ₽", x: "50%", y: "8%",  rot: 3,  delay: 0.6, size: "xs" },
];

// ── Order notification fragment ───────────────────────────────────────────────
function OrderNotif({ delay }: { delay: number }) {
  return (
    <motion.div
      className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/20 bg-[#0E1014]/90 px-3.5 py-2.5 backdrop-blur-xl"
      initial={{ opacity: 0, scale: 0.85, y: 8 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{ boxShadow: "0 8px 32px rgba(29,185,122,0.12)" }}
    >
      <div className="flex h-7 w-7 items-center justify-center rounded-xl bg-emerald-500/15">
        <Package className="h-3.5 w-3.5 text-emerald-400" />
      </div>
      <div>
        <p className="text-[11px] font-semibold text-white/85">Заказ принят</p>
        <p className="text-[10px] text-emerald-400">3 400 ₽ · сейчас</p>
      </div>
    </motion.div>
  );
}

// ── Background floating card ──────────────────────────────────────────────────
function BgCard({ card }: { card: typeof BG_CARDS[number] }) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="absolute select-none"
      style={{ left: card.x, top: card.y }}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={reduced
        ? { opacity: 1, scale: 1 }
        : { opacity: 1, scale: 1, y: [0, -10, 0], rotate: [card.rot, card.rot - 2, card.rot] }
      }
      transition={reduced
        ? { duration: 0.8, delay: 0.5 + card.delay }
        : { duration: 5 + card.delay * 2, repeat: Infinity, ease: "easeInOut", delay: card.delay }
      }
    >
      <div
        className="rounded-xl border border-white/6 bg-[#0E1014]/70 backdrop-blur-sm"
        style={{
          padding: card.size === "xs" ? "8px 12px" : "10px 14px",
          opacity: 0.45,
        }}
      >
        <div className="flex items-center gap-2">
          <card.Icon style={{ width: card.size === "xs" ? 16 : 20, height: card.size === "xs" ? 16 : 20, color: card.iconColor, flexShrink: 0 }} />
          {card.size !== "xs" && (
            <div>
              <p className="text-[10px] font-semibold text-white/60">{card.name}</p>
              <p className="font-mono text-[10px] text-emerald-400/80">{card.price}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ── Word-by-word text reveal variant ─────────────────────────────────────────
const wordVariant: Variants = {
  hidden: { y: "110%", opacity: 0 },
  visible: (i: number) => ({
    y: "0%",
    opacity: 1,
    transition: {
      duration: 0.75,
      delay: i * 0.06,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    },
  }),
};

function WordReveal({ text, className, startDelay = 0 }: { text: string; className?: string; startDelay?: number }) {
  const reduced = useReducedMotion();
  const words = text.split(" ");
  return (
    <span className={`inline ${className ?? ""}`} aria-label={text}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden">
          <motion.span
            className="inline-block"
            variants={wordVariant}
            custom={startDelay + i}
            initial="hidden"
            animate={reduced ? "visible" : undefined}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

// ── Product cards in the right artifact ──────────────────────────────────────
const PRODUCT_CARDS = [
  { Icon: IconFlower, iconColor: "#e879a0", name: "Пионовый букет",    category: "Цветы",        price: "3 400 ₽", color: "#f9e8ee", accent: "#e879a0" },
  { Icon: IconCake,   iconColor: "#2e7d32", name: "Торт «Фисташка»",   category: "Кондитерская", price: "2 800 ₽", color: "#e8f5e9", accent: "#2e7d32" },
  { Icon: IconRing,   iconColor: "#5c6bc0", name: "Кольцо из серебра", category: "Украшения",    price: "4 200 ₽", color: "#e8eaf6", accent: "#5c6bc0" },
];

// ── Main Hero ────────────────────────────────────────────────────────────────
export function Hero() {
  const reduced = useReducedMotion();
  const [businessIndex, setBusinessIndex] = useState(0);
  const [cardIndex, setCardIndex] = useState(0);
  const ProductCardIcon = PRODUCT_CARDS[cardIndex].Icon;

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setBusinessIndex((i) => (i + 1) % BUSINESS_TYPES.length), 2800);
    return () => clearInterval(id);
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;
    const id = setInterval(() => setCardIndex((i) => (i + 1) % PRODUCT_CARDS.length), 3200);
    return () => clearInterval(id);
  }, [reduced]);

  return (
    <section
      className="grain relative min-h-[100svh] overflow-hidden"
      style={{ background: "var(--space-950)" }}
    >
      {/* ── Ambient gradient orbs — no grid ───────────────────── */}
      <div
        className="orb-a absolute -left-48 -top-48 h-[680px] w-[680px] rounded-full blur-[160px]"
        style={{ background: "rgba(29,185,122,0.08)" }}
        aria-hidden="true"
      />
      <div
        className="orb-b absolute -right-32 top-0 h-[560px] w-[560px] rounded-full blur-[140px]"
        style={{ background: "rgba(124,92,252,0.06)" }}
        aria-hidden="true"
      />
      <div
        className="orb-c absolute bottom-0 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full blur-[100px]"
        style={{ background: "rgba(245,166,35,0.05)" }}
        aria-hidden="true"
      />

      {/* ── Floating background UI fragments ──────────────────── */}
      {BG_CARDS.map((card, i) => (
        <BgCard key={i} card={card} />
      ))}

      {/* ── Content grid ──────────────────────────────────────── */}
      <div className="container relative z-10 grid min-h-[100svh] items-center py-28 lg:grid-cols-[1fr_480px] lg:gap-12 lg:py-32 xl:grid-cols-[1fr_520px]">

        {/* LEFT: text */}
        <div className="order-2 lg:order-1">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="section-kicker">цифровая витрина · saas</span>
          </motion.div>

          {/* ── Headline ──────────────────────────────────────── */}
          <h1 className="mt-6 font-display text-[clamp(46px,6.5vw,88px)] font-medium leading-[1.0] tracking-[-0.02em] text-white text-balance">
            <motion.span className="block" initial="hidden" animate="visible">
              <WordReveal text="Ваш магазин" startDelay={0.2} />
            </motion.span>
            {/* "в Telegram" — emerald gradient */}
            <motion.span className="block" initial="hidden" animate="visible">
              <span className="inline-block overflow-hidden">
                <motion.span
                  className="inline-block gradient-text-emerald italic"
                  variants={wordVariant}
                  custom={0.7}
                  initial="hidden"
                  animate="visible"
                >
                  в&nbsp;Telegram
                </motion.span>
              </span>
            </motion.span>
            <motion.span className="block" initial="hidden" animate="visible">
              <WordReveal text="за 5 минут" startDelay={1.1} className="text-white/55" />
            </motion.span>
          </h1>

          {/* Sub */}
          <motion.p
            className="mt-6 max-w-lg text-base leading-7 text-white/45 sm:text-lg sm:leading-8"
            initial={{ opacity: 0, filter: "blur(8px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{ duration: 0.8, delay: 1.0 }}
          >
            Создайте красивую витрину для{" "}
            <span className="inline-block overflow-hidden align-baseline">
              <AnimatePresence mode="wait">
                <motion.span
                  key={businessIndex}
                  className="inline-block text-white/80"
                  initial={{ y: "100%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  exit={{ y: "-100%", opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                >
                  {BUSINESS_TYPES[businessIndex]}
                </motion.span>
              </AnimatePresence>
            </span>
            {" "}и принимайте заказы прямо в Telegram.
          </motion.p>

          {/* CTAs */}
          <motion.div
            className="mt-8 flex flex-col gap-3 sm:flex-row"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.15 }}
          >
            <Link
              href="/register"
              className="group inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-sm font-semibold text-black transition-all duration-300 hover:shadow-[0_0_36px_rgba(29,185,122,0.45)]"
              style={{ background: "var(--emerald)" }}
            >
              Создать витрину
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
            <Link
              href="/#pricing"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/4 px-7 text-sm font-semibold text-white/65 backdrop-blur transition-all duration-300 hover:border-white/18 hover:bg-white/7 hover:text-white"
            >
              Смотреть тарифы
            </Link>
          </motion.div>

          {/* Social proof */}
          <motion.div
            className="mt-8 flex items-center gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 1.35 }}
          >
            <div className="flex -space-x-2">
              {["#e8a87c", "#7dba94", "#a87cc8", "#7cb8e8"].map((c, i) => (
                <div
                  key={i}
                  className="flex h-7 w-7 items-center justify-center rounded-full border-2 text-[10px] font-bold text-white"
                  style={{ background: c, borderColor: "var(--space-950)" }}
                >
                  {["А", "М", "О", "К"][i]}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-1.5">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <span className="text-sm text-white/35">
                <span className="text-white/65">200+</span> магазинов работают
              </span>
            </div>
          </motion.div>
        </div>

        {/* RIGHT: product artifact */}
        <div className="order-1 flex items-center justify-center lg:order-2">
          <motion.div
            className="relative w-full max-w-[420px]"
            initial={{ opacity: 0, scale: 0.93, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.0, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Glow behind artifact */}
            <div
              className="absolute inset-0 rounded-[24px] blur-3xl"
              style={{ background: "rgba(29,185,122,0.08)", transform: "scale(1.1)" }}
            />

            {/* Browser frame */}
            <div className="relative rounded-[20px] border border-white/8 bg-[#0E1014] shadow-[0_40px_100px_rgba(0,0,0,0.65)]">
              {/* Browser chrome */}
              <div className="flex items-center gap-3 border-b border-white/6 px-4 py-3">
                <div className="flex gap-1.5">
                  <div className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" />
                  <div className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
                </div>
                <div className="flex h-6 flex-1 items-center rounded-md border border-white/8 bg-white/4 px-3">
                  <div className="mr-2 h-1.5 w-1.5 rounded-full bg-emerald-500/60" />
                  <span className="text-[11px] text-white/25">vitrina.app/цветы-марины</span>
                </div>
              </div>

              {/* Storefront UI */}
              <div className="p-4">
                {/* Store header */}
                <div className="mb-4 flex items-center gap-3">
                  <motion.div
                    className="flex h-10 w-10 items-center justify-center rounded-xl"
                    animate={{ background: PRODUCT_CARDS[cardIndex].color + "33" }}
                    transition={{ duration: 0.4 }}
                  >
                    <ProductCardIcon className="h-5 w-5" style={{ color: PRODUCT_CARDS[cardIndex].iconColor }} />
                  </motion.div>
                  <div>
                    <p className="text-sm font-semibold text-white/90">Витрина Марины</p>
                    <p className="text-[11px] text-white/30">24 товара · Принимает заказы</p>
                  </div>
                  <div className="ml-auto flex h-7 items-center rounded-full bg-emerald-500/12 px-3 text-[11px] font-medium text-emerald-400">
                    ● Открыто
                  </div>
                </div>

                {/* Product grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  {PRODUCT_CARDS.map((card, i) => (
                    <motion.div
                      key={card.name}
                      animate={cardIndex === i
                        ? { scale: 1, opacity: 1, borderColor: "rgba(255,255,255,0.12)" }
                        : { scale: 0.97, opacity: 0.45, borderColor: "rgba(255,255,255,0.04)" }
                      }
                      transition={{ duration: 0.35 }}
                      className={`rounded-xl border bg-[#1E2530] p-3 ${i === 2 ? "col-span-2" : ""}`}
                    >
                      <div
                        className="mb-2 flex h-20 items-center justify-center rounded-lg"
                        style={{ background: card.color + "18" }}
                      >
                        <card.Icon className="h-8 w-8" style={{ color: card.iconColor }} />
                      </div>
                      <p className="text-[10px] font-medium text-white/30">{card.category}</p>
                      <p className="text-xs font-semibold text-white/80">{card.name}</p>
                      <p className="mt-1 font-mono text-sm font-bold" style={{ color: card.accent }}>
                        {card.price}
                      </p>
                    </motion.div>
                  ))}
                </div>

                {/* Revenue bar */}
                <div className="mt-4 flex items-center justify-between rounded-xl border border-white/5 bg-white/2 px-4 py-3">
                  <div>
                    <p className="text-[11px] text-white/30">Заказов сегодня</p>
                    <p className="font-mono text-lg font-bold text-white">12</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-white/30">Выручка</p>
                    <p className="font-mono text-lg font-bold text-emerald-400">38 400 ₽</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Floating order notification */}
            <div className="absolute -bottom-3 -right-3">
              <OrderNotif delay={1.5} />
            </div>

            {/* Telegram badge */}
            <motion.div
              className="absolute -left-4 top-14 flex items-center gap-2 rounded-full border border-white/8 bg-[#0E1014]/95 px-3 py-2 shadow-lg backdrop-blur-xl"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1.7, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <IconTelegram className="h-4 w-4" style={{ color: "#2AABEE" }} />
              <span className="text-[11px] font-semibold text-white/65">Открыть в Telegram</span>
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* ── Scroll cue ────────────────────────────────────────── */}
      <motion.div
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2.2, duration: 0.6 }}
      >
        <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-white/20">Прокрутите</span>
        <motion.div
          className="h-8 w-px"
          style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.2), transparent)" }}
          animate={{ scaleY: [1, 0.4, 1], opacity: [0.5, 0.15, 0.5] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        />
      </motion.div>
    </section>
  );
}
