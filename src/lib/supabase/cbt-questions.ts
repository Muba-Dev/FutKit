import type { SourcedCbtQuestion, CbtQuestionDraftInput, CbtCourseBlueprint } from "@/lib/cbt/question-bank";
import type { SupabaseBrowserClient } from "./client";
import type { DbCourse, DbMaterial } from "./queries";

type Relation<T> = T | T[] | null;
type CbtQuestionRow = {
  id: string;
  course_id: string;
  topic: string | null;
  question_latex: string;
  options_json: unknown;
  correct_option: number;
  explanation_latex: string | null;
  difficulty: string | null;
  source_material_id: string | null;
  source_page: number | null;
  verified: boolean;
  verified_by: string | null;
  uploaded_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  courses?: Relation<{ code: string; title: string }>;
  materials?: Relation<{ id: string; title: string }>;
};

export type CbtQuestionReport = {
  id: string;
  question_id: string;
  reporter_id: string;
  reason: "answer_key" | "question_text" | "options" | "explanation" | "other";
  details: string | null;
  status: "open" | "resolved" | "dismissed";
  admin_note: string | null;
  created_at: string;
  reviewed_at: string | null;
  questions?: Relation<{
    id: string;
    course_id: string;
    question_latex: string;
    courses?: Relation<{ code: string }>;
  }>;
};

function pickOne<T>(value: Relation<T> | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function parseQuestionRow(row: CbtQuestionRow): SourcedCbtQuestion {
  const options = row.options_json;
  if (
    typeof row.id !== "string" ||
    typeof row.course_id !== "string" ||
    typeof row.question_latex !== "string" ||
    !Array.isArray(options) ||
    options.length !== 4 ||
    options.some(option => typeof option !== "string") ||
    !Number.isInteger(row.correct_option) ||
    row.correct_option < 0 ||
    row.correct_option >= options.length
  ) {
    throw new Error(`CBT question ${row.id || "(unknown)"} has invalid stored data.`);
  }
  const course = pickOne(row.courses);
  const material = pickOne(row.materials);
  return {
    id: row.id,
    courseCode: course?.code,
    topic: row.topic ?? "General",
    prompt: row.question_latex,
    options,
    answer: row.correct_option,
    explain: row.explanation_latex ?? "",
    verified: row.verified,
    difficulty: row.difficulty === "easy" || row.difficulty === "hard" ? row.difficulty : "medium",
    sourceMaterialId: row.source_material_id ?? undefined,
    sourceMaterialTitle: material?.title,
    sourcePage: row.source_page,
  };
}

const questionSelect = "id, course_id, topic, question_latex, options_json, correct_option, explanation_latex, difficulty, source_material_id, source_page, verified, verified_by, uploaded_by, reviewed_at, created_at, courses:course_id (code, title), materials:source_material_id (id, title)";

export async function listVerifiedCbtQuestions(
  client: SupabaseBrowserClient,
  courseId: string,
): Promise<SourcedCbtQuestion[]> {
  const { data, error } = await client
    .from("cbt_questions")
    .select(questionSelect)
    .eq("course_id", courseId)
    .eq("verified", true)
    .order("created_at", { ascending: true })
    .limit(200);
  if (error) throw new Error(`Could not load the verified CBT bank: ${error.message}`);
  return ((data ?? []) as CbtQuestionRow[]).map(parseQuestionRow);
}

export async function listAdminCbtQuestions(
  client: SupabaseBrowserClient,
  courseId?: string,
): Promise<SourcedCbtQuestion[]> {
  let query = client.from("cbt_questions").select(questionSelect).order("created_at", { ascending: false }).limit(500);
  if (courseId) query = query.eq("course_id", courseId);
  const { data, error } = await query;
  if (error) throw new Error(`Could not load CBT questions. Apply the CBT question pipeline migration if source columns are missing. ${error.message}`);
  return ((data ?? []) as CbtQuestionRow[]).map(parseQuestionRow);
}

export async function saveCbtQuestionDrafts(
  client: SupabaseBrowserClient,
  userId: string,
  course: DbCourse,
  source: DbMaterial,
  drafts: CbtQuestionDraftInput[],
): Promise<void> {
  if (!userId) throw new Error("Sign in with an administrator account to save question drafts.");
  if (!source.verified || source.review_status !== "verified" || source.course_id !== course.id) {
    throw new Error("Choose a verified source material belonging to the selected course.");
  }
  if (!drafts.length) throw new Error("Add at least one valid question before saving.");

  const { error } = await client.from("cbt_questions").insert(drafts.map(draft => ({
    course_id: course.id,
    topic: draft.topic,
    question_latex: draft.prompt,
    options_json: draft.options,
    correct_option: draft.answer,
    explanation_latex: draft.explanation,
    difficulty: draft.difficulty,
    source_material_id: source.id,
    source_page: draft.sourcePage,
    uploaded_by: userId,
    verified: false,
  })));
  if (error) throw new Error(`Could not save question drafts: ${error.message}`);
}

export async function publishCbtQuestion(
  client: SupabaseBrowserClient,
  questionId: string,
  adminId: string,
): Promise<void> {
  const { data, error } = await client
    .from("cbt_questions")
    .update({ verified: true, verified_by: adminId, reviewed_at: new Date().toISOString() })
    .eq("id", questionId)
    .eq("verified", false)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(`Could not publish the question: ${error.message}`);
  if (!data) throw new Error("This question is no longer a draft. Refresh the review queue.");
}

export async function unpublishCbtQuestion(client: SupabaseBrowserClient, questionId: string): Promise<void> {
  const { data, error } = await client
    .from("cbt_questions")
    .update({ verified: false, verified_by: null, reviewed_at: null })
    .eq("id", questionId)
    .eq("verified", true)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(`Could not withdraw the question: ${error.message}`);
  if (!data) throw new Error("This question is no longer published. Refresh the question bank.");
}

export async function deleteCbtQuestionDraft(client: SupabaseBrowserClient, questionId: string): Promise<void> {
  const { data, error } = await client
    .from("cbt_questions")
    .delete()
    .eq("id", questionId)
    .eq("verified", false)
    .select("id")
    .maybeSingle();
  if (error) throw new Error(`Could not delete the draft: ${error.message}`);
  if (!data) throw new Error("This question is no longer a draft. Refresh the question bank.");
}

export async function listCbtBlueprints(client: SupabaseBrowserClient): Promise<CbtCourseBlueprint[]> {
  const { data, error } = await client
    .from("cbt_course_blueprints")
    .select("course_id, question_count, time_limit_minutes, shuffle_questions, shuffle_options");
  if (error) throw new Error(`Could not load CBT exam blueprints: ${error.message}`);
  return (data ?? []).map(row => ({
    courseId: row.course_id,
    questionCount: row.question_count,
    timeLimitMinutes: row.time_limit_minutes,
    shuffleQuestions: row.shuffle_questions,
    shuffleOptions: row.shuffle_options,
  }));
}

export async function getCbtBlueprint(
  client: SupabaseBrowserClient,
  courseId: string,
): Promise<CbtCourseBlueprint | null> {
  const { data, error } = await client
    .from("cbt_course_blueprints")
    .select("course_id, question_count, time_limit_minutes, shuffle_questions, shuffle_options")
    .eq("course_id", courseId)
    .maybeSingle();
  if (error) throw new Error(`Could not load this course's CBT blueprint: ${error.message}`);
  if (!data) return null;
  return {
    courseId: data.course_id,
    questionCount: data.question_count,
    timeLimitMinutes: data.time_limit_minutes,
    shuffleQuestions: data.shuffle_questions,
    shuffleOptions: data.shuffle_options,
  };
}

export async function saveCbtBlueprint(
  client: SupabaseBrowserClient,
  blueprint: CbtCourseBlueprint,
  adminId: string,
): Promise<void> {
  const { error } = await client.from("cbt_course_blueprints").upsert({
    course_id: blueprint.courseId,
    question_count: blueprint.questionCount,
    time_limit_minutes: blueprint.timeLimitMinutes,
    shuffle_questions: blueprint.shuffleQuestions,
    shuffle_options: blueprint.shuffleOptions,
    updated_by: adminId,
    updated_at: new Date().toISOString(),
  }, { onConflict: "course_id" });
  if (error) throw new Error(`Could not save this CBT blueprint: ${error.message}`);
}

export async function listCbtQuestionReports(client: SupabaseBrowserClient): Promise<CbtQuestionReport[]> {
  const { data, error } = await client
    .from("cbt_question_reports")
    .select("id, question_id, reporter_id, reason, details, status, admin_note, created_at, reviewed_at, questions:question_id (id, course_id, question_latex, courses:course_id (code))")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Could not load student question reports: ${error.message}`);
  return (data ?? []) as CbtQuestionReport[];
}

export async function createCbtQuestionReport(
  client: SupabaseBrowserClient,
  questionId: string,
  reporterId: string,
  reason: CbtQuestionReport["reason"],
  details: string,
): Promise<void> {
  if (!reporterId) throw new Error("Sign in before reporting a question issue.");
  const { error } = await client.from("cbt_question_reports").insert({
    question_id: questionId,
    reporter_id: reporterId,
    reason,
    details: details.trim() || null,
  });
  if (error) throw new Error(`Could not send this report: ${error.message}`);
}

export async function reviewCbtQuestionReport(
  client: SupabaseBrowserClient,
  reportId: string,
  adminId: string,
  status: "resolved" | "dismissed",
  adminNote: string,
): Promise<void> {
  const { error } = await client.from("cbt_question_reports").update({
    status,
    admin_note: adminNote.trim() || null,
    reviewed_by: adminId,
    reviewed_at: new Date().toISOString(),
  }).eq("id", reportId);
  if (error) throw new Error(`Could not update this question report: ${error.message}`);
}
