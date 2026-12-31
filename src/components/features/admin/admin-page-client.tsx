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
        <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-extrabold uppercase tracking-widest">Administrator console</span>
        <h1 className="mt-3 mb-4 text-3xl font-extrabold tracking-tight">Administrator console</h1>
        <AuthPanel
          auth={auth}
          title="Cloud connection required"
          desc="Connect the FUTKIT Supabase project to enable secure administrator sign-in and resource management."
          adminOnly
        />
      </main>
    );
  }

  if (auth.loading) {
    return <main className="mx-auto max-w-3xl px-4 py-12 text-center"><p className={quiet}>Checking your session…</p></main>;
  }

  const isAllowed = auth.profile?.role === "admin";
  const signedIn = !!auth.userId;

  return (
    <main className="@container mx-auto max-w-[1280px] px-4 pt-5 pb-24 sm:px-8 sm:pt-8">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3 sm:mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-soft px-2.5 py-1 text-xs font-extrabold uppercase tracking-widest">Administrator console</span>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{isAllowed ? "Manage study resources" : "Administrator access"}</h1>
          <p className={`mt-1 text-sm ${quiet}`}>
            {isAllowed
              ? "Upload resources, review publications, and manage account access for FUTKIT."
              : "This console is reserved for authorized FUTKIT administrators. Student study features do not require an account."}
          </p>
        </div>
        {signedIn && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-xs">
            <span className="max-w-[220px] truncate font-bold" title={auth.email ?? undefined}>{auth.email ?? "Signed in"}</span>
            <span className={`rounded-full px-2 py-0.5 font-extrabold uppercase ${isAllowed ? "bg-soft text-brand-active" : "bg-paper-2 text-muted"}`}>{auth.profile?.role ?? "student"}</span>
            <button type="button" className={`${btn} min-h-8 px-2.5 text-xs`} onClick={() => void auth.signOut()}>Sign out</button>
          </div>
        )}
      </div>

      {!isAllowed ? (
        <div className="grid gap-4 @min-[760px]:grid-cols-[minmax(0,420px)_minmax(0,360px)]">
          {signedIn ? (
            <article className={`${card} max-w-md`}>
              <p className="font-extrabold">Administrator role required</p>
              <p className={`mt-1 text-sm ${quiet}`}>You are signed in as <strong className="text-ink">{auth.email ?? "this account"}</strong>, but this account does not have administrator access.</p>
              <div className="mt-4 rounded-xl border border-line bg-paper-2 p-3 text-sm">
                <p className="font-bold text-ink">What to do next</p>
                <p className={`mt-1 ${quiet}`}>Ask an existing FUTKIT administrator to assign the <strong className="text-ink">administrator</strong> role to this account from the User access section. After access is granted, refresh this page.</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className={btn} onClick={() => void auth.refresh()}>Refresh access</button>
                <button type="button" className={btn} onClick={() => void auth.signOut()}>Sign out</button>
              </div>
            </article>
          ) : (
            <AuthPanel
              auth={auth}
              title="Administrator sign in"
              desc="Sign in with an account that has been assigned the administrator role."
              adminOnly
            />
          )}
          <aside className={`${card} h-fit`}>
            <p className="font-extrabold">Access policy</p>
            <ul className={`mt-2 grid gap-2 text-sm ${quiet}`}>
              <li><strong className="text-ink">Students:</strong> no account required. Notes, CBT practice, GPA calculator, and saved resources are available without signing in.</li>
              <li><strong className="text-ink">Administrators:</strong> sign in here to upload resources, review submissions, publish content, and manage account roles.</li>
              <li><strong className="text-ink">Need admin access?</strong> Sign in or create an account, then ask an existing administrator to assign the administrator role.</li>
            </ul>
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
