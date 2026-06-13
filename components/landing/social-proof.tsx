"use client";

import { useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import { motion, useInView } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

// ── Animated counter ──────────────────────────────────────────────────────────
function Counter({ to, suffix = "", prefix = "" }: { to: number; suffix?: string; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const dur = 1400;
    const t0 = performance.now();
    function tick(now: number) {
      const p = Math.min((now - t0) / dur, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(eased * to));
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }, [inView, to]);

  return <span ref={ref}>{prefix}{val}{suffix}</span>;
}

// ── Metrics ───────────────────────────────────────────────────────────────────
const METRICS = [
  { value: 200, suffix: "+", label: "Магазинов запущено", sub: "прямо сейчас работают" },
  { value: 4.9, suffix: "", label: "Средний рейтинг", sub: "по отзывам клиентов", isFloat: true },
  { value: 1, suffix: " день", label: "До первого заказа", sub: "среднее время запуска" },
  { value: 99, suffix: "%", label: "Uptime", sub: "гарантия доступности" },
];

// ── Testimonials for marquee ──────────────────────────────────────────────────
const TESTIMONIALS = [
  { name: "Марина К.", biz: "Цветочный магазин", text: "За первую неделю получила 40 заказов через Telegram. Раньше это было невозможно.", stars: 5, avatar: "#e8a87c" },
  { name: "Алексей Д.", biz: "Кондитерская", text: "Запустил витрину за вечер. Клиенты сразу начали покупать — даже не ожидал такой конверсии.", stars: 5, avatar: "#7dba94" },
  { name: "Ольга М.", biz: "Украшения ручной работы", text: "Наконец нашла инструмент, который не требует программиста. Продажи выросли в 3 раза.", stars: 5, avatar: "#a87cc8" },
  { name: "Карим С.", biz: "Фермерские продукты", text: "Клиенты оценили удобство. Уже не представляю работу без этой витрины.", stars: 5, avatar: "#7cb8e8" },
  { name: "Наталья Р.", biz: "Свечи и декор", text: "Красиво, быстро, удобно. Именно то, что нужно небольшому бизнесу.", stars: 5, avatar: "#e87cb8" },
  { name: "Игорь Т.", biz: "Спортивное питание", text: "Интеграция с Telegram — это отдельная история. Заказы приходят прямо в чат.", stars: 5, avatar: "#f0c878" },
  // Doubled for seamless marquee
  { name: "Марина К.", biz: "Цветочный магазин", text: "За первую неделю получила 40 заказов через Telegram. Раньше это было невозможно.", stars: 5, avatar: "#e8a87c" },
  { name: "Алексей Д.", biz: "Кондитерская", text: "Запустил витрину за вечер. Клиенты сразу начали покупать — даже не ожидал такой конверсии.", stars: 5, avatar: "#7dba94" },
  { name: "Ольга М.", biz: "Украшения ручной работы", text: "Наконец нашла инструмент, который не требует программиста. Продажи выросли в 3 раза.", stars: 5, avatar: "#a87cc8" },
  { name: "Карим С.", biz: "Фермерские продукты", text: "Клиенты оценили удобство. Уже не представляю работу без этой витрины.", stars: 5, avatar: "#7cb8e8" },
  { name: "Наталья Р.", biz: "Свечи и декор", text: "Красиво, быстро, удобно. Именно то, что нужно небольшому бизнесу.", stars: 5, avatar: "#e87cb8" },
  { name: "Игорь Т.", biz: "Спортивное питание", text: "Интеграция с Telegram — это отдельная история. Заказы приходят прямо в чат.", stars: 5, avatar: "#f0c878" },
];

function TestimonialCard({ t }: { t: typeof TESTIMONIALS[number] }) {
  return (
    <div className="mx-3 w-[300px] shrink-0 rounded-2xl border border-white/6 bg-[#161A20] p-5">
      <div className="flex gap-0.5 mb-3">
        {[...Array(t.stars)].map((_, i) => (
          <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
        ))}
      </div>
      <p className="text-sm leading-6 text-white/60 line-clamp-3">"{t.text}"</p>
      <div className="mt-4 flex items-center gap-3">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ background: t.avatar }}
        >
          {t.name[0]}
        </div>
        <div>
          <p className="text-xs font-semibold text-white/80">{t.name}</p>
          <p className="text-[10px] text-white/35">{t.biz}</p>
        </div>
      </div>
    </div>
  );
}

export function SocialProof() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  return (
    <section
      ref={ref}
      className="overflow-hidden py-20 lg:py-28"
      style={{ background: "#F4F3EF" }}
    >
      {/* ── Metrics ─────────────────────────────────────────────── */}
      <div className="container">
        <motion.div
          className="mb-14"
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.65, ease }}
        >
          <p className="section-kicker-light">результаты</p>
          <h2 className="mt-5 font-display text-[clamp(36px,5vw,60px)] font-normal leading-tight tracking-[-0.025em] text-gray-900">
            Говорят цифры
          </h2>
        </motion.div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {METRICS.map((metric, i) => (
            <motion.div
              key={metric.label}
              className="rounded-2xl border border-black/5 bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)]"
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.65, delay: i * 0.09, ease }}
            >
              <p className="font-display text-[clamp(42px,5vw,60px)] font-normal leading-none tracking-[-0.03em] text-gray-900">
                {metric.isFloat ? (
                  <span>{metric.value}{metric.suffix}</span>
                ) : (
                  <Counter to={metric.value} suffix={metric.suffix} />
                )}
              </p>
              <p className="mt-3 text-sm font-semibold text-gray-700">{metric.label}</p>
              <p className="mt-1 text-xs text-gray-400">{metric.sub}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* ── Marquee testimonials ─────────────────────────────────── */}
      <div className="mt-16 overflow-hidden">
        {/* Fade edges */}
        <div className="pointer-events-none absolute left-0 z-10 h-full w-16 bg-gradient-to-r from-[#F4F3EF]" />
        <div className="pointer-events-none absolute right-0 z-10 h-full w-16 bg-gradient-to-l from-[#F4F3EF]" />

        <div className="relative">
          <div className="marquee-track">
            {TESTIMONIALS.map((t, i) => (
              <TestimonialCard key={`${t.name}-${i}`} t={t} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
