import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";
import { MarketingHeader } from "@/components/layout/marketing-header";
import { isAuthenticated } from "@/lib/auth";

export default function ForgotPasswordPage() {
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated()) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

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
