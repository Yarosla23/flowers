"use client";

import { useRef, useState } from "react";
import { Plus } from "lucide-react";
import { AnimatePresence, motion, useInView } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

const ITEMS = [
  {
    q: "Нужен ли программист, чтобы запустить витрину?",
    a: "Нет. Весь процесс — через дашборд: добавляете товары, загружаете фото, настраиваете категории. Никакого кода, хостинга или настройки сервера.",
  },
  {
    q: "Как клиент делает заказ?",
    a: "Клиент открывает ссылку в Telegram или браузере, листает каталог, добавляет товары в корзину и оформляет заказ. Вы получаете уведомление в Telegram с контактом и составом заказа.",
  },
  {
    q: "Какие платёжные системы поддерживаются?",
    a: "Stripe и ЮKassa — для онлайн-оплаты. Также можно включить режим «оплата при получении», если хотите принимать наличные или переводы вручную.",
  },
  {
    q: "Сколько товаров можно добавить?",
    a: "На тарифе Starter — до 50 товаров. На Pro и Business — без ограничений. Тариф можно поменять в любой момент прямо в личном кабинете.",
  },
  {
    q: "Где хранятся фотографии товаров?",
    a: "Изображения загружаются в Cloudinary — это CDN для медиафайлов. Фото отдаются быстро вне зависимости от того, откуда открыта витрина.",
  },
  {
    q: "Можно ли попробовать перед оплатой?",
    a: "Да. После регистрации у вас есть тестовый период, чтобы собрать витрину, добавить товары и проверить весь путь заказа. Карта не требуется.",
  },
];

function Item({ q, a, index, inView }: { q: string; a: string; index: number; inView: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay: 0.05 + index * 0.07, ease }}
      className="border-b border-black/6 last:border-b-0"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-start justify-between gap-6 py-6 text-left"
        aria-expanded={open}
      >
        <span className="text-base font-semibold leading-snug text-gray-900 sm:text-lg">
          {q}
        </span>
        <span
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/8 bg-white transition-transform duration-300"
          style={{ transform: open ? "rotate(45deg)" : "rotate(0deg)" }}
          aria-hidden="true"
        >
          <Plus className="h-3.5 w-3.5 text-gray-500" />
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="answer"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="overflow-hidden"
          >
            <p className="pb-6 pr-12 text-sm leading-7 text-gray-500">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function FAQ() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px 0px" });

  return (
    <section
      ref={ref}
      className="py-20 lg:py-28"
      style={{ background: "#FAFAF8" }}
    >
      <div className="container">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.65, ease }}
            className="lg:pt-2"
          >
            <p className="section-kicker-light">вопросы</p>
            <h2 className="mt-5 font-display text-[clamp(36px,4vw,52px)] font-normal leading-tight tracking-[-0.025em] text-gray-900">
              Частые вопросы перед запуском
            </h2>
            <p className="mt-4 text-sm leading-7 text-gray-400">
              Не нашли ответа — напишите нам, разберёмся вместе.
            </p>
          </motion.div>

          <div className="divide-y divide-transparent">
            {ITEMS.map((item, i) => (
              <Item key={item.q} q={item.q} a={item.a} index={i} inView={inView} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
