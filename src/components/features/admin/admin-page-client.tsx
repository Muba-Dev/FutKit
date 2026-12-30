"use client";

import { btn, card, quiet } from "@/lib/ui-styles";
import { useAuth } from "@/hooks/use-auth";
import { AuthPanel } from "@/components/features/auth/auth-panel";
import { SupabaseAdminPortal } from "@/components/features/admin/supabase-admin-portal";
import { CbtQuestionBankAdmin } from "@/components/features/admin/cbt-question-bank-admin";
import { UserAccessManager } from "@/components/features/admin/user-access-manager";

export function AdminPageClient() {
  const auth = useAuth();

  if (!auth.configured) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-12">
        <h1 className="mb-4 text-3xl font-extrabold tracking-tight">Administrator console</h1>
        <AuthPanel auth={auth} title="Administrator console unavailable" desc="Connect the FUTKIT Supabase project to sign in and manage resources." />
      </main>
    );
  }

  if (auth.loading) {
    return <main className="mx-auto max-w-3xl px-4 py-12 text-center"><p className={quiet}>Checking your session…</p></main>;
  }

  const isAllowed = auth.profile?.role === "admin";

  return (
    <main className="@container mx-auto max-w-[1280px] px-4 pt-5 pb-24 sm:px-8 sm:pt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-extrabold uppercase tracking-widest">Administrator console</span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{isAllowed ? "Manage study resources" : "Restricted access"}</h1>
          <p className={`mt-1 text-sm ${quiet}`}>
            {isAllowed ? "Upload resources, review publication, and manage account access." : "Only an account assigned the administrator role can access this console."}
          </p>
        </div>
        {isAllowed && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
            <span className="font-bold">{auth.email}</span>
            <span className="rounded-full bg-soft px-2 py-0.5 font-extrabold uppercase">admin</span>
            <button type="button" className={`${btn} min-h-8 px-2.5 text-xs`} onClick={() => void auth.signOut()}>Sign out</button>
          </div>
        )}
      </div>

      {!isAllowed ? (
        <div className="grid gap-4 @min-[760px]:grid-cols-[1fr_auto]">
          <AuthPanel auth={auth} title="Administrator sign in" desc="Sign in with an account that has been assigned the administrator role." />
          <aside className={`${card} max-w-sm`}>
            <p className="font-extrabold">Need access?</p>
            <p className={`mt-1 text-sm ${quiet}`}>Create a student account and ask an existing administrator to grant access.</p>
            <p className={`mt-2 text-xs ${quiet}`}>Students can keep using notes, CBT practice, and the GPA calculator without an account.</p>
          </aside>
        </div>
      ) : (
        <div className="grid gap-4">
          <SupabaseAdminPortal auth={auth} />
          <CbtQuestionBankAdmin auth={auth} />
          <UserAccessManager currentUserId={auth.userId} />
        </div>
      )}
    </main>
  );
}
