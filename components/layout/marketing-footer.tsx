import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";

export async function MarketingFooter() {
  const user = await getCurrentUser();
  const authLink = user
    ? { href: "/dashboard", label: "Кабинет" }
    : { href: "/login", label: "Вход" };
  const links = [
    { href: "/#story", label: "Как работает" },
    { href: "/#features", label: "Возможности" },
    { href: "/pricing", label: "Тарифы" },
    authLink,
  ];

  return (
    <footer
      className="border-t border-white/6 py-14"
      style={{ background: "var(--space-950)" }}
    >
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">

          {/* Brand */}
          <div className="max-w-sm">
            <div className="flex items-center gap-3">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold text-black"
                style={{ background: "#1DB97A" }}
              >
                V
              </div>
              <span className="font-display text-xl font-semibold text-white">Витрина</span>
            </div>
            <p className="mt-5 text-sm leading-7 text-white/35">
              Платформа для цифровых витрин малого бизнеса в Telegram и вебе. Запустите за один день.
            </p>
          </div>

          {/* Links */}
          <div className="grid gap-6 text-sm sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/25">
                Навигация
              </p>
              <div className="mt-4 flex flex-col gap-3">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-white/40 transition hover:text-white/80 focus-visible:outline-none"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/25">
                Для кого
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Флористика", "Десерты", "Подарки", "Услуги"].map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-white/8 bg-white/4 px-3 py-1.5 text-xs font-medium tracking-wide text-white/35"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/6 pt-6 flex items-center justify-between gap-4 text-xs text-white/20">
          <span>© 2025 Витрина</span>
          <span>Цифровые витрины в Telegram и вебе</span>
        </div>
      </div>
    </footer>
  );
}
