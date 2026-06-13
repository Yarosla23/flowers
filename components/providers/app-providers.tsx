"use client";

import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";

import { TelegramAutoRedirect } from "./telegram-redirect";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <TelegramAutoRedirect />
      {children}
      <Toaster richColors position="top-right" />
    </ThemeProvider>
  );
}
