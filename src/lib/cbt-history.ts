export const CBT_HISTORY_KEY = "futkit:cbt-history";
export const MAX_ATTEMPT_HISTORY = 30;

export type TopicScore = { topic: string; correct: number; total: number; percent: number };
export type AttemptRecord = {
  at: string;
  courseCode?: string;
  mode: string;
  score: number;
  total: number;
  autoSubmitted?: boolean;
  seed?: string;
  topics: TopicScore[];
  missed: string[];
};

export type QuestionLike = { id?: string; prompt: string; topic: string };

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

export function readCbtHistory(): AttemptRecord[] {
  const store = storage();
  if (!store) return [];
  try {
    const raw = store.getItem(CBT_HISTORY_KEY);
    const value = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(value)) return [];
    return value.filter(item => item && typeof item.at === "string" && Number.isFinite(item.score) && Array.isArray(item.topics));
  } catch {
    return [];
  }
}

export function saveCbtHistory(history: AttemptRecord[]): string {
  try {
    storage()?.setItem(CBT_HISTORY_KEY, JSON.stringify(history.slice(0, MAX_ATTEMPT_HISTORY)));
    return "";
  } catch (error) {
    return error instanceof Error ? error.message : "Could not save CBT history.";
  }
}

export function scoreTopics(test: QuestionLike[], missed: QuestionLike[]): TopicScore[] {
  const topics = [...new Set(test.map(q => q.topic))];
  return topics.map(topic => {
    const total = test.filter(q => q.topic === topic).length;
    const correct = total - missed.filter(q => q.topic === topic).length;
    return { topic, total, correct, percent: total ? Math.round(correct * 100 / total) : 0 };
  });
}

/** Aggregates topic accuracy over recent attempts to drive the scorecard. */
export function aggregateTopicScores(history: AttemptRecord[]): TopicScore[] {
  const byTopic = new Map<string, { correct: number; total: number }>();
  for (const attempt of history.slice(0, 10)) {
    for (const entry of attempt.topics ?? []) {
      const current = byTopic.get(entry.topic) ?? { correct: 0, total: 0 };
      current.correct += entry.correct;
      current.total += entry.total;
      byTopic.set(entry.topic, current);
    }
  }
  return [...byTopic.entries()]
    .map(([topic, { correct, total }]) => ({ topic, correct, total, percent: total ? Math.round(correct * 100 / total) : 0 }))
    .sort((a, b) => a.percent - b.percent || a.topic.localeCompare(b.topic));
}

export function questionKey(q: QuestionLike): string {
  return q.id || q.prompt;
}
