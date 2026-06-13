"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

const links = [
  { href: "/#story", label: "Как работает" },
  { href: "/#features", label: "Возможности" },
  { href: "/#pricing", label: "Тарифы" },
];

type Props = {
  authLink: { href: string; label: string };
  primaryAction: { href: string; label: string };
};

export function MarketingHeaderClient({ authLink, primaryAction }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function onScroll() { setScrolled(window.scrollY > 50); }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4 pt-3 sm:px-6">
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 py-2.5 sm:px-5 transition-all duration-300",
          scrolled
            ? "border border-white/8 bg-[#07080A]/90 shadow-[0_8px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl"
            : "border border-white/6 bg-[#07080A]/65 shadow-none backdrop-blur-md",
        )}
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
        >
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg text-sm font-bold text-black"
            style={{ background: "#1DB97A" }}
          >
            V
          </div>
          <span className="font-display text-lg font-semibold text-white">Витрина</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Основная навигация">
          {[...links, { href: authLink.href, label: authLink.label }].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="group relative rounded-xl px-4 py-2 text-sm font-medium text-white/55 transition-colors duration-200 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/40"
            >
              {/* Liquid glass hover bg */}
              <span className="absolute inset-0 rounded-xl opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                style={{ background: "rgba(255,255,255,0.07)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.08)" }}
                aria-hidden="true"
              />
              <span className="relative">{link.label}</span>
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Primary CTA */}
          <Link
            href={primaryAction.href}
            className="inline-flex h-9 items-center justify-center rounded-full px-5 text-sm font-semibold text-black transition-all duration-200 hover:shadow-[0_0_24px_rgba(29,185,122,0.4)] hover:brightness-110"
            style={{ background: "#1DB97A" }}
          >
            {primaryAction.label}
          </Link>

          {/* Burger */}
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/8 bg-white/5 text-white/55 transition hover:bg-white/8 hover:text-white lg:hidden"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Закрыть меню" : "Открыть меню"}
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <motion.div
        initial={false}
        animate={mobileOpen ? { opacity: 1, y: 0, scale: 1, pointerEvents: "auto" } : { opacity: 0, y: -6, scale: 0.98, pointerEvents: "none" }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl border border-white/8 bg-[#0A0B0E]/95 backdrop-blur-2xl lg:hidden"
      >
        <div className="grid gap-0.5 p-2">
          {[...links, { href: authLink.href, label: authLink.label }].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-4 py-3 text-sm font-medium text-white/55 transition-colors hover:bg-white/5 hover:text-white"
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
          <div className="mt-1 border-t border-white/6 pt-2">
            <Link
              href={primaryAction.href}
              className="flex h-10 items-center justify-center rounded-xl text-sm font-semibold text-black"
              style={{ background: "#1DB97A" }}
              onClick={() => setMobileOpen(false)}
            >
              {primaryAction.label}
            </Link>
          </div>
        </div>
      </motion.div>
    </header>
  );
}
