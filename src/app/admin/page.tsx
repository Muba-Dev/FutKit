import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminPageClient } from "@/components/features/admin/admin-page-client";

export const dynamic = "force-dynamic";

export default async function Page() {
  let allowed = true; // Demo mode when Supabase is not configured yet.
  let email: string | null = null;
  let role: string | null = null;

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    if (supabase) {
      const { data: { user } } = await supabase.auth.getUser();
      email = user?.email ?? null;
      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .maybeSingle();
        role = (data?.role as string | undefined) ?? "student";
      }
      allowed = role === "admin" || role === "rep";
    }
  }

  return <AdminPageClient allowed={allowed} email={email} role={role} />;
}
