"use client";

import dynamic from "next/dynamic";
import { btn, card, quiet } from "@/lib/ui-styles";
import { useAuth } from "@/hooks/use-auth";
import { AuthPanel } from "@/components/features/auth/auth-panel";
import { SupabaseAdminPortal } from "@/components/features/admin/supabase-admin-portal";

const FutKitApp = dynamic(() => import("@/components/futkit-app").then(m => m.FutKitApp), {
  ssr: false,
  loading: () => <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#f8fafc", color: "#1e1b4b" }}>Loading FUTKIT...</div>,
});

export function AdminPageClient({
  allowed,
  email,
  role,
}: {
  allowed: boolean;
  email: string | null;
  role: string | null;
}) {
  const auth = useAuth();

  if (!auth.configured) {
    return <FutKitApp initialScreen="rep" />;
  }

  if (auth.loading) {
    return <main className="mx-auto max-w-3xl px-4 py-12 text-center"><p className={quiet}>Checking your session…</p></main>;
  }

  const effectiveRole = auth.profile?.role ?? role;
  const isAllowed = effectiveRole === "admin" || effectiveRole === "rep";

  return (
    <main className="@container mx-auto max-w-[1280px] px-4 pt-5 pb-24 sm:px-8 sm:pt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-extrabold uppercase tracking-widest">Course rep portal</span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{isAllowed ? "Stage & verify course resources" : "Restricted access"}</h1>
          <p className={`mt-1 text-sm ${quiet}`}>
            {isAllowed ? "Upload drafts for review. Students only see verified materials." : "Only assigned Course Reps and Admins can access this portal."}
          </p>
        </div>
        {isAllowed && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
            <span className="font-bold">{auth.email ?? email}</span>
            <span className="rounded-full bg-soft px-2 py-0.5 font-extrabold uppercase">{effectiveRole}</span>
            <button type="button" className={`${btn} min-h-8 px-2.5 text-xs`} onClick={() => void auth.signOut()}>Sign out</button>
          </div>
        )}
      </div>

      {!isAllowed ? (
        <div className="grid gap-4 @min-[760px]:grid-cols-[1fr_auto]">
          <AuthPanel auth={auth} title="Staff & course rep sign in" desc="Sign in with an account that has been assigned the rep or admin role." />
          <aside className={`${card} max-w-sm`}>
            <p className="font-extrabold">Need access?</p>
            <p className={`mt-1 text-sm ${quiet}`}>Create a student account, then ask an administrator to promote your role in Supabase <code className="font-mono">public.profiles</code>.</p>
            <p className={`mt-2 text-xs ${quiet}`}>Students can keep using notes, CBT practice, and the GPA calculator without an account.</p>
          </aside>
        </div>
      ) : (
        <SupabaseAdminPortal auth={auth} />
      )}
    </main>
  );
}
