import { redirect } from "next/navigation";

import { OnboardingWizard } from "@/components/forms/onboarding-wizard";
import { hasFullAccessOverride } from "@/lib/access";
import { canUseFreePlan } from "@/lib/billing";
import { getCurrentProfile, getCurrentShopMembership, requireUser } from "@/lib/auth";

export default async function DashboardOnboardingPage() {
  const user = await requireUser();
  const profile = await getCurrentProfile(user.id);
  const membership = await getCurrentShopMembership(user.id);

  if (membership) {
    redirect("/dashboard");
  }

  return (
    <OnboardingWizard
      canUseFreePlan={canUseFreePlan({
        hasFullAccess: hasFullAccessOverride(user.email),
        isSuperAdmin: profile?.is_super_admin,
      })}
    />
  );
}
