import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

import { OnboardingWizard } from "@/components/forms/onboarding-wizard";
import { AppLoadingScreen } from "@/components/ui/app-loading-screen";
import { useCurrentShop } from "@/hooks/use-current-shop";

export default function OnboardingPage() {
  const navigate = useNavigate();
  const { shopId, isLoading } = useCurrentShop();

  useEffect(() => {
    if (!isLoading && shopId) {
      navigate("/dashboard", { replace: true });
    }
  }, [isLoading, shopId, navigate]);

  if (isLoading || shopId) {
    return <AppLoadingScreen />;
  }

  return <OnboardingWizard />;
}
