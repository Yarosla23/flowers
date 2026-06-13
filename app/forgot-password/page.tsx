import { redirect } from "next/navigation";

import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { getCurrentUser } from "@/lib/auth";

export default async function ForgotPasswordPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <div className="min-h-screen bg-hero-bloom">
      <MarketingHeader />
      <main className="container grid min-h-[calc(100vh-72px)] place-items-center py-12">
        <div className="w-full max-w-lg">
          <ForgotPasswordForm />
        </div>
      </main>
    </div>
  );
}
