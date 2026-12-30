"use client";

import { useCallback, useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { FutKitBadge } from "@/components/ui/futkit-badge";
import { btn, card, field, primary, quiet } from "@/lib/ui-styles";
import {
  listCourses,
  listMaterials,
  removeMaterial,
  reviewMaterial,
  uploadMaterial,
  type DbCourse,
  type DbMaterial,
} from "@/lib/supabase/queries";
import type { AuthState } from "@/hooks/use-auth";

export function SupabaseAdminPortal({ auth }: { auth: AuthState }) {
  const { client, userId, profile } = auth;
  const isAdmin = profile?.role === "admin";
  const [courses, setCourses] = useState<DbCourse[]>([]);
  const [materials, setMaterials] = useState<DbMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  const [courseId, setCourseId] = useState("");
  const [type, setType] = useState<DbMaterial["type"]>("past_question");
  const [title, setTitle] = useState("");
  const [session, setSession] = useState("");
  const [semester, setSemester] = useState<"1st" | "2nd">("1st");
  const [topic, setTopic] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    if (!client) return;
    setLoading(true);
    try {
      const [courseList, materialList] = await Promise.all([
        listCourses(client),
        isAdmin ? listMaterials(client) : listMaterials(client, { verified: false }),
      ]);
      setCourses(courseList);
      setMaterials(materialList);
      setCourseId(current => current || courseList[0]?.id || "");
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load materials.");
    }
    setLoading(false);
  }, [client, isAdmin]);

  useEffect(() => { void load(); }, [load]);

  const drafts = materials.filter(m =>
    m.review_status !== "verified" && (isAdmin || m.uploaded_by === userId)
  );
  const published = materials.filter(m => m.review_status === "verified");

  async function handleUpload(event: React.FormEvent) {
    event.preventDefault();
    if (!client || !userId || !file) return;
    setBusy("upload");
    setError("");
    setNotice("");
    try {
      const created = await uploadMaterial(client, {
        userId,
        courseId,
        type,
        title: title.trim() || file.name.replace(/\.[^.]+$/, ""),
        session,
        semester,
        topic,
        file,
      });
      setMaterials(prev => [created, ...prev]);
      setTitle("");
      setSession("");
      setTopic("");
      setFile(null);
      const input = document.getElementById("futkit-material-file") as HTMLInputElement | null;
      if (input) input.value = "";
      setNotice("Submitted for review. It will be visible only after an admin verifies it.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    }
    setBusy("");
  }

  async function handleReview(material: DbMaterial, status: "verified" | "rejected") {
    if (!client) return;
    setBusy(material.id);
    setError("");
    try {
      await reviewMaterial(client, material.id, { status });
      setMaterials(prev => prev.map(m => m.id === material.id ? { ...m, review_status: status, verified: status === "verified" } : m));
      setNotice(status === "verified" ? "Material verified and published to students." : "Material rejected and kept out of student catalog.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not update material.");
    }
    setBusy("");
  }

  async function handleDelete(material: DbMaterial) {
    if (!client) return;
    setBusy(material.id);
    setError("");
    try {
      await removeMaterial(client, material.id);
      setMaterials(prev => prev.filter(m => m.id !== material.id));
      setNotice("Material deleted.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not delete material.");
    }
    setBusy("");
  }

  return (
    <div className="grid gap-3 @min-[900px]:grid-cols-[1fr_1.2fr] @min-[900px]:gap-4">
      <article className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">Upload study resources</h2>
          <FutKitBadge tone="gold">Pending review until verified</FutKitBadge>
        </div>
        <form onSubmit={e => void handleUpload(e)} className="grid gap-2.5">
          <label className="grid gap-1 text-sm font-bold">
            Course
            <select className={field} value={courseId} onChange={e => setCourseId(e.target.value)} required>
              {courses.length === 0 && <option value="">Add courses in Supabase first</option>}
              {courses.map(c => <option key={c.id} value={c.id}>{c.code} · {c.title} ({c.level})</option>)}
            </select>
          </label>
          <div className="grid gap-2.5 @min-[440px]:grid-cols-2">
            <label className="grid gap-1 text-sm font-bold">
              Material type
              <select className={field} value={type} onChange={e => setType(e.target.value as DbMaterial["type"])}>
                <option value="note">Reading note</option>
                <option value="past_question">Past question</option>
                <option value="revision">Revision sheet</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Session / year
              <input className={field} placeholder="e.g. 2023/2024" value={session} onChange={e => setSession(e.target.value)} />
            </label>
          </div>
          <div className="grid gap-2.5 @min-[440px]:grid-cols-2">
            <label className="grid gap-1 text-sm font-bold">
              Semester
              <select className={field} value={semester} onChange={e => setSemester(e.target.value as "1st" | "2nd")}>
                <option value="1st">1st semester</option>
                <option value="2nd">2nd semester</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-bold">
              Topic tag
              <input className={field} placeholder="e.g. Limits" value={topic} onChange={e => setTopic(e.target.value)} />
            </label>
          </div>
          <label className="grid gap-1 text-sm font-bold">
            Title
            <input className={field} placeholder="e.g. MTH101 2023 Past Question" value={title} onChange={e => setTitle(e.target.value)} />
          </label>
          <label className="grid gap-1 text-sm font-bold">
            PDF or document (max 25 MB)
            <input
              id="futkit-material-file"
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.docx,application/pdf"
              required
              className={`${field} py-2 text-xs`}
              onChange={e => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <button type="submit" disabled={!client || !userId || !courseId || !file || !!busy} className={`${primary} w-full`}>
            <Icon name="upload" size={16} /> {busy === "upload" ? "Uploading…" : "Upload draft"}
          </button>
        </form>
        <p className={`mt-2 text-[11px] ${quiet}`}>Files go to a private Supabase Storage bucket. Only verified materials get signed download links for students.</p>
      </article>

      <article className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold">{isAdmin ? "Review queue" : "My drafts"}</h2>
          <FutKitBadge tone={drafts.length ? "gold" : "neutral"}>{drafts.length} pending</FutKitBadge>
        </div>
        {error && <p role="alert" className="mb-2 rounded-lg bg-error p-2.5 text-xs font-bold text-error-ink">{error}</p>}
        {notice && <p role="status" className="mb-2 rounded-lg bg-success p-2.5 text-xs font-bold text-success-ink">{notice}</p>}
        {loading ? <p className={quiet}>Loading…</p> : drafts.length === 0 ? <p className={quiet}>No pending drafts.</p> : (
          <div className="grid gap-2">
            {drafts.map(m => (
              <div key={m.id} className="rounded-xl border border-line bg-soft/40 p-2.5">
                <p className="text-sm font-extrabold">{m.title}</p>
                <p className="text-xs text-muted">{m.courses?.code ?? "Course"} · {m.session ?? "No session"} · {m.semester ?? "No semester"} semester · {m.topic ?? "No topic"}</p>
                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                  <FutKitBadge tone={m.review_status === "rejected" ? "red" : "gold"}>
                    {m.review_status === "rejected" ? "Rejected" : "Pending verification"}
                  </FutKitBadge>
                  <span className="text-[11px] font-bold uppercase text-muted">Not visible to students</span>
                </div>
                {m.rejection_note && <p className="mt-1 text-xs text-error-ink">Note: {m.rejection_note}</p>}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {isAdmin && <button className={`${primary} min-h-9 px-3 text-xs`} disabled={!!busy} onClick={() => void handleReview(m, "verified")}>Verify &amp; publish</button>}
                  {isAdmin && <button className={`${btn} min-h-9 px-3 text-xs`} disabled={!!busy} onClick={() => void handleReview(m, "rejected")}>Reject</button>}
                  <a className={`${btn} min-h-9 px-3 text-xs`} href={`/courses/${encodeURIComponent(m.courses?.code ?? courses.find(c => c.id === m.course_id)?.code ?? "MTH101")}/read/${m.id}`}>Read online</a>
                  <button className={`${btn} min-h-9 px-3 text-xs text-error-ink`} disabled={!!busy} onClick={() => void handleDelete(m)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
        {isAdmin && published.length > 0 && (
          <div className="mt-3 rounded-xl border border-line bg-soft/40 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold">Published library</h3>
              <FutKitBadge tone="green"><Icon name="check" size={13} /> {published.length} verified</FutKitBadge>
            </div>
            <p className={`mt-1 text-[11px] ${quiet}`}>Verified files are available to students without login.</p>
            <ul className="mt-2 grid max-h-52 gap-1.5 overflow-y-auto">
              {published.map(m => (
                <li key={m.id} className="flex flex-wrap items-center gap-2 text-xs">
                  <FutKitBadge tone="green"><Icon name="check" size={12} /> Verified</FutKitBadge>
                  <span className="min-w-0 break-words font-bold">{m.title}</span>
                  <span className="text-muted">{m.courses?.code ?? ""}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </article>
    </div>
  );
}
