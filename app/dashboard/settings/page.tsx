import { SettingsForm } from "@/components/forms/settings-form";
import { requireShopMembership } from "@/lib/auth";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export default async function DashboardSettingsPage() {
  const membership = await requireShopMembership();
  const supabase = await getSupabaseServerClient();
  const { data: settings } = await supabase
    .from("shop_settings")
    .select("*")
    .eq("shop_id", membership.shop_id)
    .maybeSingle();

  return <SettingsForm settings={settings} />;
}
