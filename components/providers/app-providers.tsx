"use client";

import { Toaster } from "sonner";

import { TelegramAutoRedirect } from "./telegram-redirect";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TelegramAutoRedirect />
      {children}
      <Toaster richColors position="top-right" />
    </>
  );
}
