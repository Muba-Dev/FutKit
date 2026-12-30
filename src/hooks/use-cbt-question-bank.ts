"use client";

import { useEffect, useMemo, useState } from "react";
import { questions } from "@/lib/demo-data";
import type { CbtCourseBlueprint, SourcedCbtQuestion } from "@/lib/cbt/question-bank";
import { createClient } from "@/lib/supabase/client";
import { getCbtBlueprint, listVerifiedCbtQuestions } from "@/lib/supabase/cbt-questions";

export type CbtQuestionBankState = {
  questions: SourcedCbtQuestion[];
  source: "supabase" | "local";
  blueprint: CbtCourseBlueprint | null;
  loading: boolean;
  error: string;
  notice: string;
};

function localStarterQuestions(courseCode: string): SourcedCbtQuestion[] {
  return questions
    .filter(question => (question.courseCode ?? "MTH101") === courseCode)
    .map((question, index) => ({ ...question, id: question.id ?? `${courseCode}-starter-${index + 1}` }));
}

export function useCbtQuestionBank(courseId: string | null, courseCode: string): CbtQuestionBankState {
  const fallback = useMemo(() => localStarterQuestions(courseCode), [courseCode]);
  const [state, setState] = useState<CbtQuestionBankState>({
    questions: fallback,
    source: "local",
    blueprint: null,
    loading: !!courseId,
    error: "",
    notice: "",
  });

  useEffect(() => {
    let active = true;
    if (!courseId) {
      setState({
        questions: fallback,
        source: "local",
        blueprint: null,
        loading: false,
        error: "",
        notice: "Course ID is unavailable; using the local starter question bank.",
      });
      return () => { active = false; };
    }

    const client = createClient();
    if (!client) {
      setState({
        questions: fallback,
        source: "local",
        blueprint: null,
        loading: false,
        error: "",
        notice: "Supabase is not configured; using the local starter question bank.",
      });
      return () => { active = false; };
    }

    setState(current => ({ ...current, loading: true, error: "", notice: "" }));
    Promise.all([
      listVerifiedCbtQuestions(client, courseId),
      getCbtBlueprint(client, courseId),
    ]).then(([verifiedQuestions, blueprint]) => {
      if (!active) return;
      if (verifiedQuestions.length) {
        setState({
          questions: verifiedQuestions,
          source: "supabase",
          blueprint,
          loading: false,
          error: "",
          notice: "",
        });
      } else {
        setState({
          questions: fallback,
          source: "local",
          blueprint,
          loading: false,
          error: "",
          notice: "No verified Supabase CBT questions are published for this course; showing local starter questions.",
        });
      }
    }).catch(error => {
      if (!active) return;
      setState({
        questions: fallback,
        source: "local",
        blueprint: null,
        loading: false,
        error: error instanceof Error ? error.message : "Could not load the verified CBT bank.",
        notice: "Showing local starter questions while the verified question bank is unavailable.",
      });
    });

    return () => { active = false; };
  }, [courseId, courseCode, fallback]);

  return state;
}
