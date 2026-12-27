"use client";

import { useRef, useState } from "react";
import { Icon } from "@/components/icons";
import { FutKitBadge } from "@/components/ui/futkit-badge";
import { applyBackup, collectBackup, LAST_BACKUP_KEY, parseBackup } from "@/lib/backup";
import { btn, card, primary, quiet } from "@/lib/ui-styles";

export function BackupRestore() {
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  let lastBackup = "";
  try {
    lastBackup = localStorage.getItem(LAST_BACKUP_KEY) ?? "";
  } catch {
    lastBackup = "";
  }

  function download() {
    setError("");
    setNotice("");
    try {
      const payload = collectBackup(localStorage);
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `futkit-backup-${payload.exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      localStorage.setItem(LAST_BACKUP_KEY, payload.exportedAt);
      setNotice(`Backup downloaded (${Object.keys(payload.data).length} saved settings, notes, and progress items).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create a backup on this browser.");
    }
  }

  async function restore(file: File | undefined) {
    if (!file) return;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const parsed = parseBackup(await file.text());
      const ok = window.confirm(
        `Restore this FUTKIT backup from ${parsed.exportedAt.slice(0, 10) || "an earlier date"}?\n\n` +
        "This replaces your bookmarks, profile, saved notes, CBT progress, and GPA calculator data on this device."
      );
      if (!ok) { setNotice("Restore cancelled."); return; }
      const count = applyBackup(parsed, localStorage);
      setNotice(`Restored ${count} items. Reloading FUTKIT…`);
      window.setTimeout(() => window.location.reload(), 600);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not restore this backup.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return <article className={`${card} mt-3`}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div>
        <h3 className="text-lg font-extrabold">Backup &amp; restore this device</h3>
        <p className={`mt-0.5 ${quiet}`}>Move your bookmarks, saved notes, CBT results, and GPA calculator between browsers.</p>
      </div>
      <FutKitBadge tone={lastBackup ? "green" : "neutral"}>
        <Icon name={lastBackup ? "check" : "clock"} size={14} />
        {lastBackup ? `Backed up ${new Date(lastBackup).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}` : "No backup yet"}
      </FutKitBadge>
    </div>
    <div className="mt-3 flex flex-wrap gap-2">
      <button type="button" className={primary} onClick={download}><Icon name="download" size={16} /> Download backup (.json)</button>
      <button type="button" className={btn} disabled={busy} onClick={() => fileRef.current?.click()}><Icon name="upload" size={16} /> {busy ? "Restoring…" : "Restore from backup"}</button>
      <input ref={fileRef} type="file" accept=".json,application/json" className="sr-only" aria-label="Choose a FUTKIT backup JSON file" onChange={e => void restore(e.target.files?.[0])} />
    </div>
    <p className={`mt-2 text-xs ${quiet}`}>Offline saved PDFs and documents live in your browser’s file cache and are not included in the JSON backup; tap “Save offline” again on the new device.</p>
    {notice && <p role="status" className="mt-2 rounded-xl bg-success p-2.5 text-xs font-bold text-success-ink">{notice}</p>}
    {error && <p role="alert" className="mt-2 rounded-xl bg-error p-2.5 text-xs font-bold text-error-ink">{error}</p>}
  </article>;
}
