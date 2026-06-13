"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Smartphone, Zap } from "lucide-react";
import { motion, useInView, useReducedMotion } from "framer-motion";

import { subscriptionPlans } from "@/lib/constants";
import { cn, formatMoney } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

// ── Pricing section ───────────────────────────────────────────────────────────
function PricingSection({ inView }: { inView: boolean }) {
  return (
    <section
      id="pricing"
      className="py-20 lg:py-28"
      style={{ background: "#FAFAF8" }}
    >
      <div className="container">
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease }}
        >
          <p className="section-kicker-light">тарифы</p>
          <h2 className="mt-5 font-display text-[clamp(36px,5vw,56px)] font-normal leading-tight tracking-[-0.025em] text-gray-900">
            Прозрачные цены
          </h2>
          <p className="mt-3 text-base text-gray-500">Без скрытых комиссий. Платите только за подписку.</p>
        </motion.div>

        <div className="grid gap-5 lg:grid-cols-3">
          {subscriptionPlans.map((plan, i) => (
            <motion.div
              key={plan.key}
              initial={{ opacity: 0, y: 28 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.65, delay: 0.1 + i * 0.1, ease }}
            >
              <div
                className={cn(
                  "relative h-full overflow-hidden rounded-3xl border p-7 transition-shadow duration-300 hover:shadow-[0_24px_60px_rgba(0,0,0,0.09)]",
                  plan.key === "pro"
                    ? "border-emerald-200 bg-[#f0faf5] shadow-[0_8px_40px_rgba(29,185,122,0.1)]"
                    : "border-black/6 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.04)]"
                )}
              >
                {plan.key === "pro" && (
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />
                )}
                <div className="flex items-center justify-between gap-3 mb-1">
                  <p className="text-lg font-semibold text-gray-900">{plan.name}</p>
                  {plan.key === "pro" && (
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-emerald-700">
                      Популярный
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-500">{plan.description}</p>
                <div className="my-5 pb-5 border-b border-black/6">
                  <p className="font-display text-5xl font-normal text-gray-900">{formatMoney(plan.monthlyPrice)}</p>
                  <p className="mt-1.5 text-sm text-gray-400">в месяц за магазин</p>
                </div>
                <div className="space-y-3 mb-6">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3 text-sm text-gray-600">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/register"
                  className={cn(
                    "flex h-11 w-full items-center justify-center rounded-full text-sm font-semibold transition-all",
                    plan.key === "pro"
                      ? "bg-emerald-600 text-white hover:bg-emerald-700 shadow-[0_8px_24px_rgba(29,185,122,0.28)]"
                      : "border border-black/10 bg-transparent text-gray-700 hover:bg-black/4"
                  )}
                >
                  Начать бесплатно
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Final CTA ────────────────────────────────────────────────────────────────
export function FinalCTA() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px 0px" });
  const reduced = useReducedMotion();

  // Stagger each word of the heading
  const words = ["Ваша", "витрина", "ждёт", "вас."];

  return (
    <div ref={ref}>
      <PricingSection inView={inView} />

      {/* ── Dark cinematic final block ───────────────────────────── */}
      <section
        className="grain relative overflow-hidden py-24 lg:py-36"
        style={{ background: "var(--space-950)" }}
      >
        {/* Ambient glow — emerald radial from centre */}
        <div
          className="absolute inset-x-0 top-0 mx-auto h-[500px] w-[500px] rounded-full blur-[140px]"
          style={{ background: "rgba(29,185,122,0.12)" }}
          aria-hidden="true"
        />
        <div
          className="orb-b absolute -right-20 bottom-0 h-64 w-64 rounded-full blur-3xl"
          style={{ background: "rgba(124,92,252,0.08)" }}
          aria-hidden="true"
        />

        <div className="mesh-overlay absolute inset-0 opacity-50" aria-hidden="true" />

        <div className="container relative z-10">
          <div className="mx-auto max-w-3xl text-center">
            <motion.p
              className="text-[11px] font-semibold uppercase tracking-[0.24em] text-white/30"
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.5 }}
            >
              начните сегодня
            </motion.p>

            {/* Headline word by word */}
            <h2 className="mt-6 font-display text-[clamp(48px,7vw,96px)] font-normal leading-[1.0] tracking-[-0.04em] text-white">
              {words.map((word, i) => (
                <span key={word} className="inline-block overflow-hidden">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "110%", opacity: 0 }}
                    animate={inView ? { y: "0%", opacity: 1 } : {}}
                    transition={{ duration: 0.75, delay: 0.1 + i * 0.1, ease }}
                  >
                    {word}
                    {i < words.length - 1 ? " " : ""}
                  </motion.span>
                </span>
              ))}
            </h2>

            <motion.p
              className="mx-auto mt-6 max-w-lg text-base leading-7 text-white/40 sm:text-lg"
              initial={{ opacity: 0, filter: "blur(8px)" }}
              animate={inView ? { opacity: 1, filter: "blur(0px)" } : {}}
              transition={{ duration: 0.8, delay: 0.5 }}
            >
              Запустите магазин в Telegram и вебе прямо сейчас. Без разработчиков, без сложности.
            </motion.p>

            {/* CTAs */}
            <motion.div
              className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
              initial={{ opacity: 0, y: 16 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.65, ease }}
            >
              <Link
                href="/register"
                className="group inline-flex h-13 items-center justify-center gap-2 rounded-full bg-white px-8 text-sm font-semibold text-black shadow-[0_12px_40px_rgba(255,255,255,0.12)] transition-all hover:bg-white/92 hover:shadow-[0_16px_50px_rgba(255,255,255,0.18)]"
                style={{ height: 52 }}
              >
                Запустить витрину
                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
              <Link
                href="/#story"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/12 bg-white/5 px-8 text-sm font-semibold text-white/60 backdrop-blur transition-all hover:border-white/20 hover:bg-white/8 hover:text-white"
                style={{ height: 52 }}
              >
                Как это работает
              </Link>
            </motion.div>

            {/* Trust icons */}
            <motion.div
              className="mt-12 grid gap-3 sm:grid-cols-3"
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: 1 } : {}}
              transition={{ duration: 0.6, delay: 0.85 }}
            >
              {[
                { icon: Zap, text: "Запуск без разработки" },
                { icon: Smartphone, text: "Mobile-first интерфейс" },
                { icon: BadgeCheck, text: "Без комиссии с заказов" },
              ].map((item) => (
                <div
                  key={item.text}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-white/6 bg-white/3 px-4 py-4"
                >
                  <item.icon className="h-4.5 w-4.5 text-white/30" />
                  <p className="text-center text-sm text-white/45">{item.text}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
