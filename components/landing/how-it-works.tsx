"use client";

import { useRef } from "react";
import { Link2, Package, Store, Timer } from "lucide-react";
import { motion, useInView, useScroll, useTransform } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

const STEPS = [
  {
    num: "01",
    title: "Соберите витрину",
    description: "Название, товары, категории, фотографии. Никаких технических знаний — всё через простой дашборд. Первая витрина — за 5 минут.",
    time: "< 5 минут",
    detail: "Добавьте фото, укажите цену — готово",
    Icon: Store,
  },
  {
    num: "02",
    title: "Поделитесь ссылкой",
    description: "Telegram, Instagram, QR-код. Клиент попадает в красивый мобильный магазин мгновенно — без установки приложения.",
    time: "< 1 минуты",
    detail: "Один URL — работает везде",
    Icon: Link2,
  },
  {
    num: "03",
    title: "Принимайте заказы",
    description: "Уведомления — в Telegram. Статусы, клиенты и история — в дашборде. Всё в одном потоке, без лишних инструментов.",
    time: "Автоматически",
    detail: "Заказы приходят пока вы спите",
    Icon: Package,
  },
];

function StepCard({ step, index, inView }: { step: typeof STEPS[number]; index: number; inView: boolean }) {
  return (
    <motion.div
      className="group relative"
      initial={{ opacity: 0, y: 32 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay: 0.15 + index * 0.14, ease }}
    >
      {/* Connector line (between cards) */}
      {index < STEPS.length - 1 && (
        <div className="absolute left-[calc(100%+10px)] top-10 hidden h-px w-5 bg-gradient-to-r from-black/12 to-transparent lg:block" />
      )}

      <div className="relative h-full rounded-3xl border border-black/6 bg-white p-7 shadow-[0_8px_40px_rgba(0,0,0,0.05)] transition-shadow duration-300 hover:shadow-[0_20px_60px_rgba(0,0,0,0.09)]">
        {/* Step number watermark */}
        <p
          className="absolute right-6 top-4 select-none font-display text-7xl font-semibold leading-none text-black/5 transition-colors duration-300 group-hover:text-black/7"
        >
          {step.num}
        </p>

        {/* Icon */}
        <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#f4f3ef]">
          <step.Icon className="h-6 w-6 text-gray-600" />
        </div>

        {/* Time badge */}
        <div className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <p className="text-[11px] font-semibold text-emerald-700">{step.time}</p>
        </div>

        <h3 className="text-xl font-semibold leading-tight text-gray-900">{step.title}</h3>
        <p className="mt-3 text-sm leading-7 text-gray-500">{step.description}</p>

        <div className="mt-5 flex items-center gap-2 rounded-xl bg-[#f8f7f4] px-4 py-2.5">
          <span className="text-xs font-medium text-gray-400">{step.detail}</span>
        </div>
      </div>
    </motion.div>
  );
}

export function HowItWorks() {
  const sectionRef = useRef<HTMLElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { once: true, margin: "-80px 0px" });

  // Timeline line fill on scroll
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start 80%", "end 50%"] });
  const lineScaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="how"
      aria-labelledby="how-heading"
      className="py-20 lg:py-28"
      style={{ background: "#FAFAF8" }}
    >
      <div className="container">
        {/* Header */}
        <div ref={headRef}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, ease }}
          >
            <p className="section-kicker-light">как это работает</p>
            <h2
              id="how-heading"
              className="mt-5 font-display text-[clamp(36px,5vw,60px)] font-normal leading-tight tracking-[-0.025em] text-gray-900"
            >
              От идеи до первого заказа — три шага
            </h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-gray-500">
              Не нужны программисты, дизайнеры или долгий запуск. Просто сделайте это.
            </p>
          </motion.div>

          {/* Timeline progress bar */}
          <div className="relative mt-12 hidden lg:block">
            <div className="absolute inset-y-1/2 left-0 h-px w-full -translate-y-1/2 bg-black/6" />
            <motion.div
              className="absolute inset-y-1/2 left-0 h-px -translate-y-1/2 origin-left"
              style={{
                background: "linear-gradient(to right, #1DB97A, #7FDEAC)",
                scaleX: lineScaleX,
                width: "100%",
              }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="mt-8 grid gap-5 lg:mt-0 lg:grid-cols-3">
          {STEPS.map((step, i) => (
            <StepCard key={step.num} step={step} index={i} inView={inView} />
          ))}
        </div>

        {/* Bottom CTA hint */}
        <motion.div
          className="mt-12 flex flex-col items-center gap-4 text-center"
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.6, ease }}
        >
          <div className="inline-flex items-center gap-3 rounded-2xl border border-black/6 bg-white px-6 py-4 shadow-[0_4px_20px_rgba(0,0,0,0.05)]">
            <Timer className="h-7 w-7 text-emerald-600" />
            <div className="text-left">
              <p className="text-sm font-semibold text-gray-800">Среднее время запуска</p>
              <p className="text-xs text-gray-400">от регистрации до первого заказа</p>
            </div>
            <div className="ml-4 border-l border-black/6 pl-4">
              <p className="font-mono text-2xl font-bold text-emerald-600">1 день</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
