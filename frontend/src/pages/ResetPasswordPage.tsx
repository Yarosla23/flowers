import { Link, useSearchParams } from "react-router-dom";

import { ResetPasswordForm } from "@/components/forms/reset-password-form";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  return (
    <div className="min-h-screen bg-hero-bloom">
      <MarketingHeader />
      <main className="container grid min-h-[calc(100vh-72px)] place-items-center py-12">
        <div className="w-full max-w-xl">
          {token ? (
            <ResetPasswordForm />
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Ссылка недействительна</CardTitle>
                <CardDescription>
                  Ссылка восстановления устарела или уже была использована.
                </CardDescription>
              </CardHeader>
              <CardContent className="grid gap-3">
                <Link to="/forgot-password" className={cn(buttonVariants(), "w-full")}>
                  Запросить новую ссылку
                </Link>
                <Link to="/login" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
                  Вернуться ко входу
                </Link>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
