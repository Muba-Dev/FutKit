"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";
import { btn, card, field, primary } from "@/lib/ui-styles";
import type { AuthState } from "@/hooks/use-auth";

export function AuthPanel({
  auth,
  title = "Sign in to FUTKIT",
  desc = "Sign in to save materials offline, sync your progress, or access the course rep portal.",
}: {
  auth: AuthState;
  title?: string;
  desc?: string;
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
          Add your Supabase project URL and anon key to <code className="font-mono">.env.local</code>, then restart the dev server to enable accounts, verified uploads, and cloud sync.
        </p>
        <p className="mt-2 text-sm text-muted">You can still browse courses, practice CBT, and use the GPA calculator offline in this browser.</p>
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
        <span className="grid size-8 place-items-center rounded-lg bg-soft text-brand-active"><Icon name="user" size={17} /></span>
        <div>
          <h2 className="text-lg font-extrabold">{title}</h2>
          <p className="text-xs text-muted">{desc}</p>
        </div>
      </div>
      <div role="group" aria-label="Account mode" className="mb-3 flex gap-2">
        <button type="button" className={mode === "signin" ? primary : btn} aria-pressed={mode === "signin"} onClick={() => { setMode("signin"); setLocalError(""); setNotice(""); }}>Sign in</button>
        <button type="button" className={mode === "signup" ? primary : btn} aria-pressed={mode === "signup"} onClick={() => { setMode("signup"); setLocalError(""); setNotice(""); }}>Create account</button>
      </div>
      <form onSubmit={e => void submit(e)} className="grid gap-2.5">
        <label className="grid gap-1 text-sm font-bold">
          Email
          <input type="email" autoComplete="email" required className={field} value={email} onChange={e => setEmail(e.target.value)} />
        </label>
        <label className="grid gap-1 text-sm font-bold">
          Password
          <input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required minLength={6} className={field} value={password} onChange={e => setPassword(e.target.value)} />
        </label>
        {(localError || auth.error) && <p role="alert" className="rounded-lg bg-error p-2.5 text-xs font-bold text-error-ink">{localError || auth.error}</p>}
        {notice && <p role="status" className="rounded-lg bg-success p-2.5 text-xs font-bold text-success-ink">{notice}</p>}
        <button type="submit" disabled={busy} className={`${primary} w-full`}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}</button>
      </form>
      <p className="mt-2 text-[11px] text-muted">New accounts start as <strong>student</strong>. Ask an administrator to assign Course Rep or Admin rights.</p>
    </article>
  );
}
