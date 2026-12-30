"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/dialog";
import { btn, field, primary, quiet } from "@/lib/ui-styles";
import { createCbtQuestionReport, type CbtQuestionReport } from "@/lib/supabase/cbt-questions";
import { createClient } from "@/lib/supabase/client";

const reasons: Array<{ value: CbtQuestionReport["reason"]; label: string }> = [
  { value: "answer_key", label: "The answer key may be wrong" },
  { value: "question_text", label: "The question text is unclear" },
  { value: "options", label: "An option is missing or incorrect" },
  { value: "explanation", label: "The explanation has an error" },
  { value: "other", label: "Other issue" },
];

export function CbtQuestionReportButton({ questionId }: { questionId: string }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<CbtQuestionReport["reason"]>("answer_key");
  const [details, setDetails] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const client = createClient();
    if (!client) {
      setError("Question reporting is unavailable while Supabase is disconnected.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data: { user }, error: authError } = await client.auth.getUser();
      if (authError) throw new Error(`Could not check your sign-in: ${authError.message}`);
      if (!user) throw new Error("Sign in to submit a question report.");
      await createCbtQuestionReport(client, questionId, user.id, reason, details);
      setNotice("Thank you. Your report was sent to the administrator review queue.");
      setOpen(false);
      setDetails("");
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not submit this report.");
    } finally {
      setBusy(false);
    }
  }

  return <>
    <button type="button" className={`${btn} min-h-10 px-3 text-xs`} onClick={() => { setOpen(true); setError(""); setNotice(""); }}>
      Report question
    </button>
    {notice && <p role="status" className="mt-1 text-xs font-bold text-success-ink">{notice}</p>}
    {open && <Modal title="Report a question issue" close={() => setOpen(false)}>
      <form className="grid gap-3" onSubmit={event => void submit(event)}>
        <p className={quiet}>Reports are linked to this question and reviewed by an administrator. Sign-in is required to prevent duplicate or abusive submissions.</p>
        <label className="grid gap-1 text-sm font-bold">Issue type
          <select className={field} value={reason} onChange={event => setReason(event.target.value as CbtQuestionReport["reason"])}>
            {reasons.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="grid gap-1 text-sm font-bold">Details (optional)
          <textarea className={`${field} min-h-24 py-2`} maxLength={1200} value={details} onChange={event => setDetails(event.target.value)} />
        </label>
        {error && <p role="alert" className="rounded-lg bg-error p-2 text-sm font-bold text-error-ink">{error}{error.includes("Sign in") && <> <a className="underline" href="/admin">Open sign-in</a></>}</p>}
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btn} onClick={() => setOpen(false)}>Cancel</button>
          <button type="submit" className={primary} disabled={busy}>{busy ? "Sending…" : "Send report"}</button>
        </div>
      </form>
    </Modal>}
  </>;
}
