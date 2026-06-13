import { isAuthenticated } from "@/lib/auth";

import { MarketingHeaderClient } from "./marketing-header.client";

export function MarketingHeader() {
  const isAuth = isAuthenticated();
  const authLink = isAuth
    ? { href: "/dashboard", label: "Кабинет" }
    : { href: "/login", label: "Вход" };
  const primaryAction = isAuth
    ? { href: "/dashboard", label: "Кабинет" }
    : { href: "/register", label: "Начать" };

  return <MarketingHeaderClient authLink={authLink} primaryAction={primaryAction} />;
}
