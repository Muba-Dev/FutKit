"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { FutKitBadge } from "@/components/ui/futkit-badge";
import { btn, card, field, primary, quiet } from "@/lib/ui-styles";
import { parseCbtQuestionImport, sourceReviewHref, type CbtCourseBlueprint, type CbtQuestionDraftInput, type SourcedCbtQuestion } from "@/lib/cbt/question-bank";
import {
  deleteCbtQuestionDraft,
  listAdminCbtQuestions,
  listCbtBlueprints,
  listCbtQuestionReports,
  publishCbtQuestion,
  reviewCbtQuestionReport,
  saveCbtBlueprint,
  saveCbtQuestionDrafts,
  unpublishCbtQuestion,
  type CbtQuestionReport,
} from "@/lib/supabase/cbt-questions";
import { listCourses, listMaterials, type DbCourse, type DbMaterial } from "@/lib/supabase/queries";
import type { AuthState } from "@/hooks/use-auth";

const questionTemplate = `[
  {
    "topic": "",
    "prompt": "",
    "options": ["", "", "", ""],
    "answer": null,
    "explanation": "",
    "difficulty": "medium",
    "sourcePage": 1
  }
]`;

const heldMth101SourceId = "30d607d5-61d8-4221-b26b-4e9e3e6e3a41";

const reportReasonLabels: Record<CbtQuestionReport["reason"], string> = {
  answer_key: "Answer key may be wrong",
  question_text: "Question text issue",
  options: "Option issue",
  explanation: "Explanation issue",
  other: "Other",
};

function relation<T>(value: T | T[] | null | undefined): T | null {
  return Array.isArray(value) ? value[0] ?? null : value ?? null;
}

export function CbtQuestionBankAdmin({ auth }: { auth: AuthState }) {
  const { client, userId, profile } = auth;
  const isAdmin = profile?.role === "admin";
  const [courses, setCourses] = useState<DbCourse[]>([]);
  const [materials, setMaterials] = useState<DbMaterial[]>([]);
  const [questions, setQuestions] = useState<Awaited<ReturnType<typeof listAdminCbtQuestions>>>([]);
  const [blueprints, setBlueprints] = useState<CbtCourseBlueprint[]>([]);
  const [reports, setReports] = useState<CbtQuestionReport[]>([]);
  const [courseId, setCourseId] = useState("");
  const [materialId, setMaterialId] = useState("");
  const [importJson, setImportJson] = useState("");
  const [previewDrafts, setPreviewDrafts] = useState<CbtQuestionDraftInput[] | null>(null);
  const [importError, setImportError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [questionCount, setQuestionCount] = useState("");
  const [timeLimitMinutes, setTimeLimitMinutes] = useState("");
  const [shuffleQuestions, setShuffleQuestions] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(false);
  const [reportNotes, setReportNotes] = useState<Record<string, string>>({});

  const load = useCallback(async () => {
    if (!client || !isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const [courseList, materialList] = await Promise.all([
        listCourses(client),
        listMaterials(client, { verified: true }),
      ]);
      const level100Courses = courseList.filter(course => course.level.toLowerCase().includes("100"));
      setCourses(level100Courses);
      setMaterials(materialList.filter(material => material.verified && material.review_status === "verified"));
      setCourseId(current => current || level100Courses.find(course => course.code === "MTH101")?.id || level100Courses[0]?.id || "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Could not load course and source-material lists.");
    }

    const results = await Promise.allSettled([
      listAdminCbtQuestions(client),
      listCbtBlueprints(client),
      listCbtQuestionReports(client),
    ]);
    const failures: string[] = [];
    if (results[0].status === "fulfilled") setQuestions(results[0].value);
    else failures.push(results[0].reason instanceof Error ? results[0].reason.message : "Could not load CBT questions.");
    if (results[1].status === "fulfilled") setBlueprints(results[1].value);
    else failures.push(results[1].reason instanceof Error ? results[1].reason.message : "Could not load CBT blueprints.");
    if (results[2].status === "fulfilled") setReports(results[2].value);
    else failures.push(results[2].reason instanceof Error ? results[2].reason.message : "Could not load student reports.");
    if (failures.length) setError(current => [current, ...failures].filter(Boolean).join(" "));
    setLoading(false);
  }, [client, isAdmin]);

  useEffect(() => { void load(); }, [load]);

  const selectedCourse = courses.find(course => course.id === courseId) ?? null;
  const sourceMaterials = useMemo(
    () => materials.filter(material => material.course_id === courseId),
    [materials, courseId],
  );
  const selectedMaterial = sourceMaterials.find(material => material.id === materialId) ?? null;
  const selectedSourceMappingHeld = selectedCourse?.code === "MTH101" && selectedMaterial?.id === heldMth101SourceId;
  const courseQuestions = questions.filter(question => question.courseCode === selectedCourse?.code);
  const sourceById = new Map(materials.map(material => [material.id, material]));
  const courseBlueprint = blueprints.find(blueprint => blueprint.courseId === courseId) ?? null;
  const missingCourseSourceCount = courseQuestions.reduce((count, question) => {
    const sourceMaterialId = question.sourceMaterialId;
    return count + (!sourceMaterialId || !sourceById.has(sourceMaterialId) ? 1 : 0);
  }, 0);

  useEffect(() => {
    setMaterialId(current => sourceMaterials.some(material => material.id === current) ? current : sourceMaterials[0]?.id ?? "");
  }, [sourceMaterials]);

  useEffect(() => {
    setQuestionCount(String(courseBlueprint?.questionCount ?? 40));
    setTimeLimitMinutes(String(courseBlueprint?.timeLimitMinutes ?? 40));
    setShuffleQuestions(courseBlueprint?.shuffleQuestions ?? true);
    setShuffleOptions(courseBlueprint?.shuffleOptions ?? false);
  }, [courseId, courseBlueprint]);

  if (!isAdmin) return null;

  function validateAndPreview() {
    setImportError("");
    const result = parseCbtQuestionImport(importJson);
    if (result.drafts === null) {
      setPreviewDrafts(null);
      setImportError(result.error);
      return;
    }
    if (result.courseCode && selectedCourse && result.courseCode !== selectedCourse.code.toUpperCase()) {
      setPreviewDrafts(null);
      setImportError(`This bank is labeled ${result.courseCode}, but ${selectedCourse.code} is selected. Select the matching course before previewing.`);
      return;
    }
    setPreviewDrafts(result.drafts);
  }

  async function handleSaveDrafts() {
    if (selectedSourceMappingHeld) {
      setImportError("This source is mapped to MTH101, but its guide identifies MAT111. Do not import it for MTH101 until the course mapping is corrected.");
      return;
    }
    if (!client || !userId || !selectedCourse || !selectedMaterial || !previewDrafts) {
      setImportError("Choose a 100L course and a verified source, then preview valid questions before saving.");
      return;
    }
    setBusy("import");
    setError("");
    setNotice("");
    try {
      await saveCbtQuestionDrafts(client, userId, selectedCourse, selectedMaterial, previewDrafts);
      setNotice(`${previewDrafts.length} CBT question${previewDrafts.length === 1 ? "" : "s"} saved as unpublished drafts.`);
      setPreviewDrafts(null);
      setImportJson("");
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save question drafts.");
    } finally {
      setBusy("");
    }
  }

  async function handlePublish(questionId: string) {
    if (!client || !userId) return;
    setBusy(questionId);
    setError("");
    setNotice("");
    try {
      await publishCbtQuestion(client, questionId, userId);
      setNotice("Question verified and published to the student CBT bank.");
      await load();
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : "Could not publish the question.");
    } finally {
      setBusy("");
    }
  }

  async function handleUnpublish(questionId: string) {
    if (!client) return;
    setBusy(questionId);
    setError("");
    setNotice("");
    try {
      await unpublishCbtQuestion(client, questionId);
      setNotice("Question withdrawn from the student bank and returned to drafts.");
      await load();
    } catch (unpublishError) {
      setError(unpublishError instanceof Error ? unpublishError.message : "Could not withdraw the question.");
    } finally {
      setBusy("");
    }
  }

  function copyQuestionToEditor(question: SourcedCbtQuestion) {
    setImportJson(JSON.stringify([{
      topic: question.topic,
      prompt: question.prompt,
      options: question.options,
      answer: question.answer,
      explanation: question.explain,
      difficulty: question.difficulty ?? "medium",
      sourcePage: question.sourcePage ?? undefined,
    }], null, 2));
    setPreviewDrafts(null);
    setImportError("");
    if (question.sourceMaterialId && sourceById.has(question.sourceMaterialId)) {
      setMaterialId(question.sourceMaterialId);
    }
    setNotice("Copied into the authoring editor. Make and review corrections, save a new draft, then withdraw the old version.");
  }

  async function handleDelete(questionId: string) {
    if (!client) return;
    setBusy(questionId);
    setError("");
    setNotice("");
    try {
      await deleteCbtQuestionDraft(client, questionId);
      setNotice("Unpublished question draft deleted.");
      await load();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete the draft.");
    } finally {
      setBusy("");
    }
  }

  async function handleBlueprintSave(event: React.FormEvent) {
    event.preventDefault();
    if (!client || !userId || !selectedCourse) return;
    const count = Number(questionCount);
    const minutes = Number(timeLimitMinutes);
    if (!Number.isInteger(count) || count < 1 || count > 200 || !Number.isInteger(minutes) || minutes < 1 || minutes > 300) {
      setError("Blueprint values must be whole numbers: 1–200 questions and 1–300 minutes.");
      return;
    }
    setBusy("blueprint");
    setError("");
    setNotice("");
    try {
      await saveCbtBlueprint(client, {
        courseId: selectedCourse.id,
        questionCount: count,
        timeLimitMinutes: minutes,
        shuffleQuestions,
        shuffleOptions,
      }, userId);
      setNotice(`${selectedCourse.code} exam blueprint saved.`);
      await load();
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save the exam blueprint.");
    } finally {
      setBusy("");
    }
  }

  async function handleReportReview(report: CbtQuestionReport, status: "resolved" | "dismissed") {
    if (!client || !userId) return;
    setBusy(report.id);
    setError("");
    setNotice("");
    try {
      await reviewCbtQuestionReport(client, report.id, userId, status, reportNotes[report.id] ?? "");
      setNotice(`Student report ${status}.`);
      await load();
    } catch (reviewError) {
      setError(reviewError instanceof Error ? reviewError.message : "Could not update the student report.");
    } finally {
      setBusy("");
    }
  }

  return <section className="grid gap-3">
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-xl font-extrabold">CBT question bank</h2>
        <p className={quiet}>Author from verified 100L sources, preview privately, then publish only after answer-key review.</p>
      </div>
      <FutKitBadge tone="gold">{questions.filter(question => !question.sourceMaterialId).length} legacy questions without source links</FutKitBadge>
    </div>
    {error && <p role="alert" className="rounded-xl bg-error p-3 text-sm font-bold text-error-ink">{error}</p>}
    {notice && <p role="status" className="rounded-xl bg-success p-3 text-sm font-bold text-success-ink">{notice}</p>}

    <div className="grid gap-3 lg:grid-cols-2">
      <article className={card}>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-extrabold">Course exam blueprint</h3>
          <FutKitBadge tone={courseBlueprint ? "green" : "gold"}>{courseBlueprint ? "Configured" : "Not configured"}</FutKitBadge>
        </div>
        <p className={`mb-3 ${quiet}`}>Set per-course exam overrides. Without a saved blueprint, exam mode uses up to 40 verified questions and one minute per selected question.</p>
        <form className="grid gap-2.5" onSubmit={event => void handleBlueprintSave(event)}>
          <label className="grid gap-1 text-sm font-bold">Course
            <select className={field} value={courseId} onChange={event => setCourseId(event.target.value)} required>
              {courses.map(course => <option key={course.id} value={course.id}>{course.code} · {course.title}</option>)}
              {!courses.length && <option value="">No 100L courses found</option>}
            </select>
          </label>
          <div className="grid grid-cols-2 gap-2.5">
            <label className="grid gap-1 text-sm font-bold">Question count
              <input className={field} type="number" min="1" max="200" value={questionCount} onChange={event => setQuestionCount(event.target.value)} required />
            </label>
            <label className="grid gap-1 text-sm font-bold">Time limit (minutes)
              <input className={field} type="number" min="1" max="300" value={timeLimitMinutes} onChange={event => setTimeLimitMinutes(event.target.value)} required />
            </label>
          </div>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-brand-active" checked={shuffleQuestions} onChange={event => setShuffleQuestions(event.target.checked)} /><span>Shuffle question order using a recorded random seed</span></label>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1 accent-brand-active" checked={shuffleOptions} onChange={event => setShuffleOptions(event.target.checked)} /><span>Shuffle options and preserve the correct answer mapping</span></label>
          {selectedCourse && courseQuestions.filter(question => question.verified).length < Number(questionCount) &&
            <p className="rounded-lg bg-warm p-2 text-xs font-bold text-warm-ink">The target count exceeds the questions currently in this course bank.</p>}
          <button type="submit" className={primary} disabled={!selectedCourse || !!busy}>{busy === "blueprint" ? "Saving…" : "Save course blueprint"}</button>
        </form>
      </article>

      <article className={card}>
        <h3 className="mb-1 font-extrabold">Import or author draft questions</h3>
        <p className={`mb-3 ${quiet}`}>Choose a verified source listed in Supabase. The answer index is zero-based (0 = A). Each question must include an explanation.</p>
        <div className="grid gap-2.5">
          <label className="grid gap-1 text-sm font-bold">Course
            <select className={field} value={courseId} onChange={event => setCourseId(event.target.value)} required>
              {courses.map(course => <option key={course.id} value={course.id}>{course.code} · {course.title}</option>)}
              {!courses.length && <option value="">No 100L courses found</option>}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-bold">Verified source material
            <select className={field} value={materialId} onChange={event => setMaterialId(event.target.value)} required>
              {sourceMaterials.map(material => <option key={material.id} value={material.id}>{material.title} · {material.session ?? "No session"}</option>)}
              {!sourceMaterials.length && <option value="">No verified source material for this course</option>}
            </select>
          </label>
          {selectedMaterial && selectedCourse && <a className="text-sm font-bold underline" href={sourceReviewHref(selectedCourse.code, selectedMaterial.id)} target="_blank" rel="noreferrer">Open verified source for review: {selectedMaterial.title}</a>}
          {selectedSourceMappingHeld && <p role="alert" className="rounded-lg bg-error p-2 text-xs font-bold text-error-ink">This source is mapped to MTH101, but its guide identifies MAT111. It cannot be used for MTH101 question drafts until the course mapping is corrected.</p>}
          <label id="cbt-question-import" className="grid gap-1 text-sm font-bold">Question JSON
            <textarea className={`${field} min-h-40 py-2 font-mono text-xs`} value={importJson} onChange={event => { setImportJson(event.target.value); setPreviewDrafts(null); setImportError(""); }} placeholder={questionTemplate} spellCheck={false} />
          </label>
          {importError && <p role="alert" className="rounded-lg bg-error p-2 text-xs font-bold text-error-ink">{importError}</p>}
          <button type="button" className={btn} onClick={validateAndPreview} disabled={!importJson.trim()}>Preview {selectedCourse?.code ?? "course"} questions</button>
        </div>
        {previewDrafts && <div className="mt-3 rounded-xl border border-gold/60 bg-warm/40 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2"><h4 className="font-extrabold">Private preview · {previewDrafts.length} question{previewDrafts.length === 1 ? "" : "s"}</h4><FutKitBadge tone="gold">Draft only</FutKitBadge></div>
          {previewDrafts.map((draft, index) => <div key={`${index}-${draft.prompt}`} className="mt-3 border-t border-line pt-3">
            <p className="text-sm font-bold">{index + 1}. {draft.prompt}</p>
            <ol className="my-2 grid gap-1 text-sm">{draft.options.map((option, optionIndex) => <li key={optionIndex} className={optionIndex === draft.answer ? "font-extrabold text-success-ink" : quiet}>{String.fromCharCode(65 + optionIndex)}. {option}{optionIndex === draft.answer ? " · keyed answer" : ""}</li>)}</ol>
            <p className={`text-xs ${quiet}`}>{draft.topic ?? "General"} · {draft.difficulty}{draft.sourcePage ? ` · Source page/slide ${draft.sourcePage}` : ""}</p>
            <p className={`mt-1 text-sm ${quiet}`}>{draft.explanation}</p>
          </div>)}
          <button type="button" className={`${primary} mt-3`} disabled={!!busy || !selectedMaterial || !selectedCourse || selectedSourceMappingHeld} onClick={() => void handleSaveDrafts()}>
            {busy === "import" ? "Saving drafts…" : `Save ${previewDrafts.length} as drafts`}
          </button>
        </div>}
      </article>
    </div>

    <article className={card}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><h3 className="font-extrabold">Question review queue</h3><p className={quiet}>{selectedCourse?.code ?? "Selected course"} · preview source and answer before publishing</p></div>
        <FutKitBadge tone="gold">{missingCourseSourceCount} source links need review</FutKitBadge>
      </div>
      {loading ? <p className={quiet}>Loading question bank…</p> : courseQuestions.length === 0 ? <p className={quiet}>No CBT questions stored for this course yet.</p> : (
        <div className="grid gap-2">
          {courseQuestions.map(question => {
            const sourceMaterialId = question.sourceMaterialId;
            const source = sourceMaterialId ? sourceById.get(sourceMaterialId) : null;
            const isVerified = Boolean(question.verified);
            const sourceHref = sourceMaterialId && selectedCourse
              ? sourceReviewHref(selectedCourse.code, sourceMaterialId, question.sourcePage)
              : null;
            return <details key={question.id} className="rounded-xl border border-line p-3">
              <summary className="flex min-h-10 cursor-pointer flex-wrap items-center justify-between gap-2 font-bold">
                <span className="min-w-0 flex-1">{question.prompt}</span>
                <FutKitBadge tone={isVerified ? "green" : "gold"}>{isVerified ? "Published" : "Draft"}</FutKitBadge>
              </summary>
              <ol className="my-2 grid gap-1 text-sm">{question.options.map((option, index) => <li key={index} className={index === question.answer ? "font-extrabold text-success-ink" : quiet}>{String.fromCharCode(65 + index)}. {option}{index === question.answer ? " · keyed answer" : ""}</li>)}</ol>
              <p className={`text-sm ${quiet}`}>{question.explain || "No explanation saved."}</p>
              <p className={`mt-2 text-xs ${quiet}`}>{question.topic} · {question.difficulty ?? "medium"} · {source?.title ?? question.sourceMaterialTitle ?? "No linked source"}{question.sourcePage ? ` · page/slide ${question.sourcePage}` : ""}</p>
              {sourceHref && <a className="mt-2 inline-flex min-h-10 items-center text-sm font-bold underline" href={sourceHref} target="_blank" rel="noreferrer">Review original source</a>}
              <div className="mt-2 flex flex-wrap gap-2">
                {!isVerified && <button type="button" className={`${primary} min-h-10 px-3 text-xs`} disabled={!!busy || !source} onClick={() => void handlePublish(question.id)}>Verify &amp; publish</button>}
                {isVerified && <button type="button" className={`${btn} min-h-10 px-3 text-xs`} disabled={!!busy} onClick={() => void handleUnpublish(question.id)}>Withdraw for correction</button>}
                {!isVerified && <button type="button" className={`${btn} min-h-10 px-3 text-xs`} disabled={!!busy} onClick={() => void handleDelete(question.id)}>Delete draft</button>}
                <button type="button" className={`${btn} min-h-10 px-3 text-xs`} onClick={() => copyQuestionToEditor(question)}>Copy to authoring editor</button>
              </div>
            </details>;
          })}
        </div>
      )}
    </article>

    <article className={card}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div><h3 className="font-extrabold">Student question reports</h3><p className={quiet}>Review suspected answer-key, wording, option, and explanation errors.</p></div>
        <FutKitBadge tone={reports.some(report => report.status === "open") ? "gold" : "neutral"}>{reports.filter(report => report.status === "open").length} open</FutKitBadge>
      </div>
      {reports.filter(report => report.status === "open").length === 0 ? <p className={quiet}>No open student reports.</p> : <div className="grid gap-2">
        {reports.filter(report => report.status === "open").map(report => {
          const question = relation(report.questions);
          const reportCourse = relation(question?.courses);
          return <div key={report.id} className="rounded-xl border border-line p-3">
            <p className="text-sm font-extrabold">{reportCourse?.code ?? "Course"} · {reportReasonLabels[report.reason]}</p>
            <p className="mt-1 text-sm">{question?.question_latex ?? "Question unavailable"}</p>
            {report.details && <p className={`mt-1 text-sm ${quiet}`}>Student note: {report.details}</p>}
            <label className="mt-2 grid gap-1 text-xs font-bold">Admin review note
              <input className={field} maxLength={1200} value={reportNotes[report.id] ?? ""} onChange={event => setReportNotes(current => ({ ...current, [report.id]: event.target.value }))} />
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className={`${primary} min-h-10 px-3 text-xs`} disabled={!!busy} onClick={() => void handleReportReview(report, "resolved")}>Mark resolved</button>
              <button type="button" className={`${btn} min-h-10 px-3 text-xs`} disabled={!!busy} onClick={() => void handleReportReview(report, "dismissed")}>Dismiss report</button>
            </div>
          </div>;
        })}
      </div>}
    </article>
  </section>;
}
