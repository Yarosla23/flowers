import Link from "next/link";

export function MarketingFooter() {
  return (
    <footer className="border-t border-border/70 bg-white/90">
      <div className="container flex flex-col gap-6 py-10 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between">
        <div>
          <p className="font-display text-2xl text-foreground">FlowerSaaS</p>
          <p>Платформа для цветочных магазинов, которые продают через Telegram.</p>
        </div>

        <div className="flex gap-5">
          <Link href="/features">Возможности</Link>
          <Link href="/pricing">Тарифы</Link>
          <Link href="/login">Вход</Link>
        </div>
      </div>
    </footer>
  );
}
