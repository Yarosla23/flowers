"use client";

import { useRef } from "react";
import { BadgeCheck, Globe, MessageCircle, ShoppingBag } from "lucide-react";
import { IconFlower, IconTelegram } from "@/components/icons";
import { motion, useInView } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

function TelegramCard() {
  return (
    <div
      className="grain shimmer-hover relative h-full overflow-hidden rounded-3xl border border-white/6 p-8 lg:p-10"
      style={{ background: "#0B0C14" }}
    >
      {/* Ambient blue/violet glow */}
      <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full blur-3xl" style={{ background: "rgba(42,171,238,0.1)" }} />
      <div className="absolute bottom-0 left-10 h-32 w-32 rounded-full blur-3xl" style={{ background: "rgba(124,92,252,0.08)" }} />

      <div className="relative">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ background: "rgba(42,171,238,0.12)" }}
        >
          <IconTelegram className="h-6 w-6" style={{ color: "#2AABEE" }} />
        </div>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/30">Telegram</p>
        <h3 className="mt-3 font-display text-3xl font-normal leading-tight text-white sm:text-4xl">
          Клиенты уже там.
          <br />
          <span className="text-white/45">Витрина открывается прямо в чате.</span>
        </h3>
        <p className="mt-5 text-sm leading-7 text-white/40">
          Поделитесь ссылкой в канале или личке — клиент попадает в полноценный магазин без переходов и установок.
        </p>

        <div className="mt-8 space-y-3">
          {[
            "Уведомления о заказах в Telegram",
            "Открывается как веб-приложение внутри чата",
            "Нет ничего лишнего между интересом и покупкой",
          ].map((item) => (
            <div key={item} className="flex items-start gap-3 text-sm text-white/55">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "#2AABEE" }} />
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* Telegram UI mockup */}
        <div className="mt-8 rounded-2xl border border-white/6 bg-[#161A20] p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="h-8 w-8 rounded-full bg-blue-500/20 flex items-center justify-center">
              <IconFlower className="h-4 w-4 text-blue-300" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white/75">Витрина Марины</p>
              <p className="text-[10px] text-white/30">бот · онлайн</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="inline-block max-w-[75%] rounded-2xl rounded-tl-sm bg-[#1E2530] px-4 py-2.5">
              <p className="text-xs text-white/75">Привет! Посмотри мой новый каталог 👇</p>
            </div>
            <div className="flex justify-end">
              <div className="inline-block max-w-[75%] rounded-2xl rounded-tr-sm bg-blue-500/20 px-4 py-2.5">
                <p className="flex items-center gap-1.5 text-xs text-white/75">
                  <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                  Открыть витрину
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function WebCard() {
  return (
    <div
      className="grain shimmer-hover relative h-full overflow-hidden rounded-3xl border border-white/6 p-8 lg:p-10"
      style={{ background: "#0F1210" }}
    >
      {/* Ambient green glow */}
      <div className="absolute -left-8 bottom-0 h-40 w-40 rounded-full blur-3xl" style={{ background: "rgba(29,185,122,0.1)" }} />
      <div className="absolute right-0 top-16 h-32 w-32 rounded-full blur-3xl" style={{ background: "rgba(245,166,35,0.06)" }} />

      <div className="relative">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ background: "rgba(29,185,122,0.12)" }}
        >
          <Globe className="h-6 w-6" style={{ color: "#1DB97A" }} />
        </div>
        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/30">Веб</p>
        <h3 className="mt-3 font-display text-3xl font-normal leading-tight text-white sm:text-4xl">
          Та же витрина —
          <br />
          <span className="text-white/45">в любом браузере.</span>
        </h3>
        <p className="mt-5 text-sm leading-7 text-white/40">
          Instagram, WhatsApp, QR-код — один URL ведёт к красивому мобильному магазину везде, где есть интернет.
        </p>

        <div className="mt-8 space-y-3">
          {[
            "Оптимизировано под мобильный браузер",
            "Удобная корзина и оформление заказа",
            "Отдельная ссылка для каждого магазина",
          ].map((item) => (
            <div key={item} className="flex items-start gap-3 text-sm text-white/55">
              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "#1DB97A" }} />
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* Browser URL mockup */}
        <div className="mt-8 rounded-2xl border border-white/6 bg-[#161A20] p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="flex gap-1.5">
              <div className="h-2 w-2 rounded-full bg-white/15" />
              <div className="h-2 w-2 rounded-full bg-white/15" />
              <div className="h-2 w-2 rounded-full bg-white/15" />
            </div>
            <div className="flex flex-1 items-center rounded-lg border border-white/8 bg-[#13161B] px-3 py-1.5 gap-2">
              <div className="h-2.5 w-2.5 rounded-full" style={{ background: "#1DB97A" }} />
              <p className="font-mono text-[11px] text-white/35">vitrina.app/цветы-марины</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {["#e879a0", "#e05252", "#d4a017", "#c06090", "#7db96f", "#d48a72"].map((color) => (
              <div key={color} className="aspect-square rounded-xl bg-white/4 flex items-center justify-center">
                <IconFlower className="h-5 w-5" style={{ color }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Platform() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  return (
    <section
      ref={ref}
      className="py-20 lg:py-28"
      style={{ background: "var(--space-800)" }}
    >
      <div className="container">
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 24 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, ease }}
        >
          <p className="section-kicker">платформа</p>
          <h2 className="mt-5 font-display text-[clamp(36px,5vw,60px)] font-normal leading-tight tracking-[-0.025em] text-white">
            Один магазин — два канала
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-white/40">
            Запустите один раз и работайте везде. Не нужно создавать разные версии.
          </p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-2">
          <motion.div
            className="min-h-[560px]"
            initial={{ opacity: 0, x: -32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.75, delay: 0.1, ease }}
          >
            <TelegramCard />
          </motion.div>
          <motion.div
            className="min-h-[560px]"
            initial={{ opacity: 0, x: 32 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.75, delay: 0.2, ease }}
          >
            <WebCard />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
