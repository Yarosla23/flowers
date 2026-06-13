"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useTelegram } from "@/hooks/use-telegram";

export function TelegramAutoRedirect() {
  const { startParam, isWebApp } = useTelegram();
  const router = useRouter();

  useEffect(() => {
    if (isWebApp && startParam) {
      // Если есть startParam, значит это slug магазина
      // Например: t.me/my_bot/app?startapp=rose-shop
      router.replace(`/shop/${startParam}`);
    }
  }, [isWebApp, startParam, router]);

  return null;
}
