import { RegisterForm } from "@/components/forms/register-form";
import { MarketingHeader } from "@/components/layout/marketing-header";

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-hero-bloom">
      <MarketingHeader />
      <main className="container grid min-h-[calc(100vh-72px)] place-items-center py-12">
        <div className="w-full max-w-xl">
          <RegisterForm />
        </div>
      </main>
    </div>
  );
}
