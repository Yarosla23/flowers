import Link from "next/link";

import { ResetPasswordForm } from "@/components/forms/reset-password-form";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { cn } from "@/lib/utils";

export default async function ResetPasswordPage() {
  const user = await getCurrentUser();

  return (
    <div className="min-h-screen bg-hero-bloom">
      <MarketingHeader />
      <main className="container grid min-h-[calc(100vh-72px)] place-items-center py-12">
        <div className="w-full max-w-xl">
          {user ? (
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
                <Link href="/forgot-password" className={cn(buttonVariants(), "w-full")}>
                  Запросить новую ссылку
                </Link>
                <Link href="/login" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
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
