import { getCurrentUser } from "@/lib/auth";

import { MarketingHeaderClient } from "./marketing-header.client";

export async function MarketingHeader() {
  const user = await getCurrentUser();
  const isAuthenticated = Boolean(user);
  const authLink = user
    ? { href: "/dashboard", label: "Кабинет" }
    : { href: "/login", label: "Вход" };
  const primaryAction = isAuthenticated
    ? { href: "/dashboard", label: "Кабинет" }
    : { href: "/register", label: "Начать" };

  return <MarketingHeaderClient authLink={authLink} primaryAction={primaryAction} />;
}
