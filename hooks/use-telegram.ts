"use client";

import { useEffect, useState } from "react";

import { TelegramWebApp } from "@/types/telegram";

export function useTelegram() {
  const [webApp] = useState<TelegramWebApp | null>(() => {
    if (typeof window === "undefined") {
      return null;
    }

    return window.Telegram?.WebApp ?? null;
  });

  useEffect(() => {
    if (webApp) {
      webApp.ready();
    }
  }, [webApp]);

  const user = webApp?.initDataUnsafe?.user;
  const startParam = webApp?.initDataUnsafe?.start_param;

  return {
    webApp,
    user,
    startParam,
    tg: webApp,
    isWebApp: !!webApp,
  };
}
