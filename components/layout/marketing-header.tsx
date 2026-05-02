import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/features", label: "Возможности" },
  { href: "/pricing", label: "Тарифы" },
  { href: "/login", label: "Вход" },
];

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 backdrop-blur">
      <div className="container flex h-18 items-center justify-between gap-6">
        <Link href="/" className="font-display text-3xl font-semibold">
          FlowerSaaS
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-muted-foreground transition hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <Link href="/register" className={cn(buttonVariants(), "whitespace-nowrap")}>
          Начать бесплатно
        </Link>
      </div>
    </header>
  );
}
