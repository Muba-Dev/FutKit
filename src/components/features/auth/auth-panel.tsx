"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { btn, card, field, primary } from "@/lib/ui-styles";
import type { AuthState } from "@/hooks/use-auth";

export function AuthPanel({
  auth,
  title = "Sign in to FUTKIT",
  desc = "Sign in to save materials offline and sync your study progress.",
  adminOnly = false,
}: {
  auth: AuthState;
  title?: string;
  desc?: string;
  adminOnly?: boolean;
}) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState("");
  const [notice, setNotice] = useState("");

  if (!auth.configured) {
    return (
      <article className={card}>
        <h2 className="text-lg font-extrabold">Cloud features not configured yet</h2>
        <p className="mt-1 text-sm text-muted">
          Add your Supabase project URL and anon key to <code className="font-mono">.env.local</code>, then restart the dev server to enable secure sign-in and cloud features.
        </p>
        <p className="mt-2 text-sm text-muted">{adminOnly ? "Administrator sign-in will be available after the project connection is configured." : "You can still browse courses, practice CBT, and use the GPA calculator offline in this browser."}</p>
      </article>
    );
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setLocalError("");
    setNotice("");
    if (email.trim().length < 5 || password.length < 6) {
      setLocalError("Enter a valid email and a password of at least 6 characters.");
      setBusy(false);
      return;
    }
    const error = mode === "signin"
      ? await auth.signIn(email, password)
      : await auth.signUp(email, password);
    if (error) setLocalError(error);
    else {
      setPassword("");
      setNotice(mode === "signup" ? "Account created. Check your email if confirmation is required." : "Signed in.");
    }
    setBusy(false);
  }

  return (
    <article className={`${card} max-w-md`}>
      <div className="mb-3 flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-soft text-brand-active"><Icon name={adminOnly ? "shield" : "user"} size={17} /></span>
        <div>
          <h2 className="text-lg font-extrabold">{title}</h2>
          <p className="text-xs text-muted">{desc}</p>
        </div>
      </div>
      {adminOnly && (
        <div className="mb-3 rounded-xl border border-line bg-paper-2 p-3 text-xs text-muted">
          <p><strong className="text-ink">Students:</strong> no sign-in required for study resources, CBT practice, or the GPA calculator.</p>
          <p className="mt-1"><strong className="text-ink">Administrators:</strong> sign in to manage resources and account access.</p>
        </div>
      )}
      <div role="group" aria-label="Account mode" className="mb-3 flex gap-2">
        <button type="button" className={mode === "signin" ? primary : btn} aria-pressed={mode === "signin"} onClick={() => { setMode("signin"); setLocalError(""); setNotice(""); }}>Sign in</button>
        <button type="button" className={mode === "signup" ? primary : btn} aria-pressed={mode === "signup"} onClick={() => { setMode("signup"); setLocalError(""); setNotice(""); }}>Create account</button>
      </div>
      <form onSubmit={e => void submit(e)} className="grid gap-2.5">
        <label className="grid gap-1 text-sm font-bold">
          Email
          <input type="email" autoComplete="email" required className={field} value={email} onChange={e => setEmail(e.target.value)} placeholder="name@example.com" />
        </label>
        <label className="grid gap-1 text-sm font-bold">
          Password
          <input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={6} className={field} value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" />
        </label>
        {(localError || auth.error) && <p role="alert" className="rounded-lg bg-error p-2.5 text-xs font-bold text-error-ink">{localError || auth.error}</p>}
        {notice && <p role="status" className="rounded-lg bg-success p-2.5 text-xs font-bold text-success-ink">{notice}</p>}
        <button type="submit" disabled={busy} className={`${primary} w-full`}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="mt-3 text-[11px] leading-relaxed text-muted">
        {adminOnly
          ? "Administrator access is granted only after an existing administrator assigns the administrator role to your account."
          : "New accounts start as student accounts. Ask an administrator if you need console access."}
      </p>
    </article>
  );
}
