import type { Question } from "@/lib/demo-data";

export type CbtQuestionDraftInput = {
  topic: string | null;
  prompt: string;
  options: [string, string, string, string];
  answer: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
  sourcePage: number | null;
};

export type CbtCourseBlueprint = {
  courseId: string;
  questionCount: number;
  timeLimitMinutes: number;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
};

export type SourcedCbtQuestion = Omit<Question, "id"> & {
  id: string;
  verified?: boolean;
  sourceMaterialId?: string;
  sourceMaterialTitle?: string;
  sourcePage?: number | null;
};

type ParseResult =
  | { drafts: CbtQuestionDraftInput[]; error: null }
  | { drafts: null; error: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundedText(value: unknown, min: number, max: number): value is string {
  return typeof value === "string" && value.trim().length >= min && value.trim().length <= max;
}

export function parseCbtQuestionImport(json: string): ParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid JSON.";
    return { drafts: null, error: `Question import is not valid JSON: ${message}` };
  }

  const rows = Array.isArray(parsed) ? parsed : [parsed];
  if (!rows.length) return { drafts: null, error: "Add at least one question." };
  if (rows.length > 50) return { drafts: null, error: "Import at most 50 questions per batch." };

  const drafts: CbtQuestionDraftInput[] = [];
  const seenPrompts = new Set<string>();
  for (const [index, raw] of rows.entries()) {
    const prefix = `Question ${index + 1}: `;
    if (!isRecord(raw)) return { drafts: null, error: `${prefix}expected a JSON object.` };
    if (!boundedText(raw.prompt, 8, 3000)) {
      return { drafts: null, error: `${prefix}prompt must contain 8–3000 characters.` };
    }
    if (!Array.isArray(raw.options) || raw.options.length !== 4 || raw.options.some(option => !boundedText(option, 1, 500))) {
      return { drafts: null, error: `${prefix}provide exactly four non-empty options, each at most 500 characters.` };
    }
    if (!Number.isInteger(raw.answer) || (raw.answer as number) < 0 || (raw.answer as number) > 3) {
      return { drafts: null, error: `${prefix}answer must be a zero-based option index from 0 to 3.` };
    }
    if (!boundedText(raw.explanation, 8, 4000)) {
      return { drafts: null, error: `${prefix}explanation must contain 8–4000 characters.` };
    }
    if (raw.topic !== undefined && raw.topic !== null && raw.topic !== "" && !boundedText(raw.topic, 1, 120)) {
      return { drafts: null, error: `${prefix}topic must be at most 120 characters.` };
    }
    const difficulty = raw.difficulty ?? "medium";
    if (difficulty !== "easy" && difficulty !== "medium" && difficulty !== "hard") {
      return { drafts: null, error: `${prefix}difficulty must be easy, medium, or hard.` };
    }
    const sourcePage = raw.sourcePage ?? null;
    if (sourcePage !== null && (!Number.isSafeInteger(sourcePage) || (sourcePage as number) < 1)) {
      return { drafts: null, error: `${prefix}sourcePage must be a positive whole number.` };
    }

    const prompt = raw.prompt.trim();
    const key = prompt.toLocaleLowerCase();
    if (seenPrompts.has(key)) return { drafts: null, error: `${prefix}duplicate prompt in this batch.` };
    seenPrompts.add(key);
    drafts.push({
      topic: typeof raw.topic === "string" && raw.topic.trim() ? raw.topic.trim() : null,
      prompt,
      options: raw.options.map((option: string) => option.trim()) as CbtQuestionDraftInput["options"],
      answer: raw.answer as number,
      explanation: raw.explanation.trim(),
      difficulty,
      sourcePage: sourcePage as number | null,
    });
  }
  return { drafts, error: null };
}

function hashSeed(seed: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: string): () => number {
  let state = hashSeed(seed) || 0x6d2b79f5;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(values: readonly T[], seed: string): T[] {
  const result = [...values];
  const random = seededRandom(seed);
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function createCbtRandomSeed(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function prepareCbtExam<T extends SourcedCbtQuestion>(
  bank: readonly T[],
  blueprint: CbtCourseBlueprint | null,
  seed: string,
): { questions: T[]; seed: string; timeLimitSeconds: number } {
  const count = blueprint ? Math.min(blueprint.questionCount, bank.length) : bank.length;
  const candidates = blueprint?.shuffleQuestions ? shuffled(bank, `${seed}:questions`) : [...bank];
  const selected = candidates.slice(0, count);
  const questions = blueprint?.shuffleOptions
    ? selected.map((question, index) => {
      const optionOrder = shuffled(question.options.map((_, optionIndex) => optionIndex), `${seed}:${question.id ?? index}:options`);
      return {
        ...question,
        options: optionOrder.map(optionIndex => question.options[optionIndex]),
        answer: optionOrder.indexOf(question.answer),
      };
    })
    : selected;

  return {
    questions,
    seed,
    timeLimitSeconds: blueprint
      ? blueprint.timeLimitMinutes * 60
      : questions.length * 60,
  };
}

export function sourceReviewHref(courseCode: string, materialId: string, page?: number | null): string {
  const base = `/courses/${encodeURIComponent(courseCode)}/read/${encodeURIComponent(materialId)}`;
  return page && Number.isSafeInteger(page) && page > 0 ? `${base}?page=${page}` : base;
}
