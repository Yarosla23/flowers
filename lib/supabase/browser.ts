"use client";

import { createBrowserClient } from "@supabase/ssr";

import { getSupabasePublishableKey } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

let browserClient: any = null;

export function getSupabaseBrowserClient() {
  if (!browserClient) {
    browserClient = createBrowserClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      getSupabasePublishableKey(),
    ) as any;
  }

  return browserClient;
}
