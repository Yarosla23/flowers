import { Link } from "react-router-dom";

import { MarketingHeader } from "@/components/layout/marketing-header";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-hero-bloom">
      <MarketingHeader />
      <main className="container grid place-items-center py-24">
        <div className="max-w-xl text-center">
          <h1 className="font-display text-6xl font-semibold">Страница не найдена</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Запрошенная страница не существует или магазин сейчас недоступен.
          </p>
          <Link to="/" className={cn(buttonVariants(), "mt-8")}>
            На главную
          </Link>
        </div>
      </main>
    </div>
  );
}
