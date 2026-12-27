"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { FutKitBadge } from "@/components/ui/futkit-badge";
import type { DbMaterial } from "@/lib/supabase/queries";
import { getOfflineMaterials, removeMaterialOffline, saveMaterialOffline } from "@/lib/reader-offline";
import { btn, primary } from "@/lib/ui-styles";

export function MaterialCardActions({
  material,
  courseCode,
}: {
  material: DbMaterial;
  courseCode: string;
}) {
  const code = material.courses?.code ?? courseCode;
  const [cached, setCached] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => { setCached(Boolean(getOfflineMaterials()[material.id])); }, [material.id]);

  async function toggleOffline() {
    setBusy(true);
    setError("");
    try {
      if (cached) {
        await removeMaterialOffline(material.id);
        setCached(false);
      } else {
        await saveMaterialOffline({
          id: material.id,
          title: material.title,
          courseCode: code,
          sizeBytes: material.file_size_bytes,
        });
        setCached(true);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update offline copy.");
    } finally {
      setBusy(false);
    }
  }

  return <div className="flex flex-wrap items-center gap-2">
    <FutKitBadge tone="green"><Icon name="check" size={15} /> Verified</FutKitBadge>
    <Link className={primary} href={`/courses/${encodeURIComponent(code)}/read/${material.id}`}>
      <Icon name="file" size={16} /> Read online
    </Link>
    <button type="button" className={btn} aria-pressed={cached} disabled={busy} onClick={() => void toggleOffline()}>
      <Icon name={cached ? "check" : "download"} size={15} />
      {busy ? "Saving…" : cached ? "Saved offline" : "Save offline"}
    </button>
    <a className={btn} href={`/api/materials/${material.id}/download`}><Icon name="download" size={16} /> Download</a>
    {error && <span role="alert" className="w-full text-xs font-bold text-error-ink">{error}</span>}
  </div>;
}
