import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  parseCbtQuestionImport,
  prepareCbtExam,
  sourceReviewHref,
} from "../src/lib/cbt/question-bank.ts";

const draft = {
  topic: "Sets",
  prompt: "Which set contains the even integers from one to five?",
  options: ["{2, 4}", "{1, 3, 5}", "{2, 3, 4}", "{1, 2, 3, 4, 5}"],
  answer: 0,
  explanation: "The even integers in the range are 2 and 4.",
  difficulty: "easy",
  sourcePage: 3,
};

test("question importer validates required fields and accepts a single object or batch", () => {
  const single = parseCbtQuestionImport(JSON.stringify(draft));
  assert.equal(single.error, null);
  assert.deepEqual(single.drafts, [{ ...draft, topic: "Sets" }]);

  const batch = parseCbtQuestionImport(JSON.stringify([draft, { ...draft, prompt: "Which set contains the odd integers from one to five?" }]));
  assert.equal(batch.error, null);
  assert.equal(batch.drafts.length, 2);
});

test("question importer accepts course-bank envelopes and checks the declared course", () => {
  const bank = parseCbtQuestionImport(JSON.stringify({
    course: "COS101",
    draft: true,
    questions: [{ ...draft, explanation: undefined, explain: draft.explanation, courseCode: "COS101" }],
  }));
  assert.equal(bank.error, null);
  assert.equal(bank.courseCode, "COS101");
  assert.equal(bank.drafts[0].explanation, draft.explanation);

  const mismatch = parseCbtQuestionImport(JSON.stringify({
    course: "COS101",
    questions: [{ ...draft, courseCode: "MTH101" }],
  }));
  assert.match(mismatch.error, /does not match the course bank/);
});

test("question importer rejects invalid answer keys, duplicate prompts, and oversized batches", () => {
  assert.match(parseCbtQuestionImport(JSON.stringify({ ...draft, answer: 4 })).error, /zero-based option index/);
  assert.match(parseCbtQuestionImport(JSON.stringify([draft, draft])).error, /duplicate prompt/);
  assert.match(parseCbtQuestionImport(JSON.stringify(Array.from({ length: 51 }, (_, i) => ({ ...draft, prompt: `Question number ${i}` })))).error, /at most 50/);
  assert.match(parseCbtQuestionImport("{").error, /valid JSON/);
});

test("exam preparation is reproducible and preserves correct answers when shuffling options", () => {
  const bank = Array.from({ length: 5 }, (_, i) => ({
    id: `q-${i}`,
    courseCode: "COS101",
    topic: "Binary",
    prompt: `Question ${i}`,
    options: [`wrong-${i}-a`, `right-${i}`, `wrong-${i}-b`, `wrong-${i}-c`],
    answer: 1,
    explain: "The selected value is correct.",
  }));
  const blueprint = {
    courseId: "course-id",
    questionCount: 3,
    timeLimitMinutes: 25,
    shuffleQuestions: true,
    shuffleOptions: true,
  };
  const first = prepareCbtExam(bank, blueprint, "attempt-seed");
  const repeated = prepareCbtExam(bank, blueprint, "attempt-seed");
  assert.deepEqual(first, repeated);
  assert.equal(first.questions.length, 3);
  assert.equal(first.timeLimitSeconds, 1500);
  for (const question of first.questions) {
    assert.equal(question.options[question.answer], `right-${Number(question.id.slice(2))}`);
  }
});

test("default exam preparation uses up to 40 questions and one minute per question", () => {
  const bank = Array.from({ length: 48 }, (_, i) => ({
    id: `default-${i}`,
    courseCode: "GST111",
    topic: "Practice",
    prompt: `Default question ${i}`,
    options: ["A", "B", "C", "D"],
    answer: 2,
    explain: "The selected answer is correct.",
  }));
  const first = prepareCbtExam(bank, null, "default-seed");
  const repeated = prepareCbtExam(bank, null, "default-seed");
  assert.deepEqual(first, repeated);
  assert.equal(first.questions.length, 40);
  assert.equal(first.timeLimitSeconds, 2400);

  const shortExam = prepareCbtExam(bank.slice(0, 7), null, "short-seed");
  assert.equal(shortExam.questions.length, 7);
  assert.equal(shortExam.timeLimitSeconds, 420);
});

test("source review links encode course, material, and page references", () => {
  assert.equal(sourceReviewHref("COS 101", "material/id", 7), "/courses/COS%20101/read/material%2Fid?page=7");
});

test("course draft banks parse and validate any provided source locations", async () => {
  for (const path of ["content/cbt-drafts/COS101.draft.json", "content/cbt-drafts/GST111.draft.json"]) {
    const result = parseCbtQuestionImport(await readFile(path, "utf8"));
    assert.equal(result.error, null, `${path}: ${result.error}`);
    assert.ok(result.drafts.length >= 5);
    assert.ok(result.drafts.every(question => question.sourcePage === null || (Number.isSafeInteger(question.sourcePage) && question.sourcePage > 0)));
  }
});

test("question pipeline migration keeps drafts and reports behind admin RLS", async () => {
  const migration = await readFile("supabase/migrations/20261230_cbt_question_pipeline.sql", "utf8");
  assert.match(migration, /admin create source-backed cbt drafts/);
  assert.match(migration, /m\.course_id = cbt_questions\.course_id/);
  assert.match(migration, /m\.verified = true/);
  assert.match(migration, /admin verify source-backed cbt questions/);
  assert.match(migration, /admin manage cbt course blueprints/);
  assert.match(migration, /read own or admin cbt question reports/);
  assert.match(migration, /students report cbt questions/);
  assert.match(migration, /admin review cbt question reports/);
  assert.match(migration, /admin review materials/);
  assert.match(migration, /not materials\.verified/);
});
