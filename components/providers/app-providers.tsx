"use client";

import { useEffect } from "react";
import { Toaster } from "sonner";

export function AppProviders({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const telegram = (window as typeof window & {
      Telegram?: {
        WebApp?: {
          ready: () => void;
          expand: () => void;
        };
      };
    }).Telegram?.WebApp;

    telegram?.ready();
    telegram?.expand();
  }, []);

  return (
    <>
      {children}
      <Toaster richColors position="top-right" />
    </>
  );
}
