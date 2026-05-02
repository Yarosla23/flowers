import { createClient } from "@supabase/supabase-js";

import { getSupabaseAdminKey } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

let adminClient: any = null;

export function getSupabaseAdminClient() {
  if (!adminClient) {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = getSupabaseAdminKey();

    if (!supabaseUrl) {
      throw new Error("Не задан NEXT_PUBLIC_SUPABASE_URL.");
    }

    if (!supabaseKey) {
      throw new Error(
        "Не задан серверный ключ Supabase. Добавьте SUPABASE_SECRET_KEY или SUPABASE_SERVICE_ROLE_KEY в .env.local.",
      );
    }

    if (supabaseKey.startsWith("sb_publishable_")) {
      throw new Error(
        "В серверный ключ Supabase вставлен publishable key. Замените SUPABASE_SECRET_KEY или SUPABASE_SERVICE_ROLE_KEY на secret/service_role key из Supabase Dashboard -> Project Settings -> API.",
      );
    }

    adminClient = createClient<Database>(
      supabaseUrl,
      supabaseKey,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    ) as any;
  }

  return adminClient;
}
