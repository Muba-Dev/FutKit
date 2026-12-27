export type SearchableCourse = { code: string; title: string };
export type SearchableMaterial = { courseCode?: string; title?: string; topic?: string | null };
export type RankedCourse<T extends SearchableCourse> = {
  course: T;
  score: number;
  reason: "Code match" | "Title match" | "Material match" | "Close match";
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function compact(value: string) {
  return normalize(value).replace(/\s+/g, "");
}

/** Bounded Levenshtein distance; returns max + 1 when too different. */
export function editDistance(a: string, b: string, max = 2): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      const value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      current[j] = value;
      if (value < rowMin) rowMin = value;
    }
    if (rowMin > max) return max + 1;
    previous = current;
  }
  return previous[b.length];
}

function isSubsequence(needle: string, haystack: string) {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j++) {
    if (haystack[j] === needle[i]) i++;
  }
  return i === needle.length;
}

/**
 * Ranks courses by code, title, and associated study material terms.
 * Tolerates spacing ("mth 101") and small typos ("chm101" -> "CHM101").
 */
export function searchCourses<T extends SearchableCourse>(
  query: string,
  courses: T[],
  materials: SearchableMaterial[] = [],
): RankedCourse<T>[] {
  const raw = query.trim();
  if (!raw) return courses.map(course => ({ course, score: 1, reason: "Title match" }));
  const q = normalize(raw);
  const qc = compact(raw);
  if (!qc) return courses.map(course => ({ course, score: 1, reason: "Title match" }));
  const tokens = q.split(" ").filter(Boolean);
  const fuzzyAllowed = qc.length >= 3;

  const materialsByCourse = new Map<string, string[]>();
  for (const item of materials) {
    const code = item.courseCode?.trim().toUpperCase();
    if (!code) continue;
    const list = materialsByCourse.get(code) ?? [];
    const text = `${item.title ?? ""} ${item.topic ?? ""}`.toLowerCase();
    if (text.trim()) list.push(text);
    materialsByCourse.set(code, list);
  }

  const results: RankedCourse<T>[] = [];
  for (const course of courses) {
    const code = compact(course.code);
    const title = normalize(course.title);
    const haystack = `${course.code} ${course.title}`.toLowerCase();
    const related = (materialsByCourse.get(course.code.toUpperCase()) ?? []).join(" ");
    let score = 0;
    let reason: RankedCourse<T>["reason"] = "Title match";

    if (code === qc) { score = 100; reason = "Code match"; }
    else if (code.startsWith(qc)) { score = 92; reason = "Code match"; }
    else if (code.includes(qc)) { score = 84; reason = "Code match"; }
    else if (title.includes(q)) { score = 76; reason = "Title match"; }
    else if (tokens.length > 1 && tokens.every(t => haystack.includes(t))) { score = 70; reason = "Title match"; }
    else if (related.includes(q) || (tokens.length > 1 && tokens.every(t => related.includes(t)))) { score = 64; reason = "Material match"; }
    else if (fuzzyAllowed && isSubsequence(qc, code)) { score = 56; reason = "Close match"; }
    else if (fuzzyAllowed) {
      const codeDistance = qc.length >= 4 ? editDistance(qc, code, 2) : 3;
      if (codeDistance <= 2 && Math.abs(qc.length - code.length) <= 2) {
        score = Math.max(score, 54 - codeDistance * 6);
        reason = "Close match";
      } else {
        const titleTokens = title.split(" ").filter(t => t.length >= 3);
        for (const token of tokens) {
          if (token.length < 3) continue;
          if (titleTokens.some(t => editDistance(token, t, 2) <= 2)) {
            score = Math.max(score, 46);
            reason = "Close match";
            break;
          }
        }
        // Match a material keyword with a single minor typo (e.g. "stoichometry").
        if (!score && qc.length >= 4) {
          for (const chunk of related.split(/[^a-z0-9]+/)) {
            if (chunk.length >= 4 && editDistance(qc, chunk, 1) <= 1) {
              score = 44;
              reason = "Material match";
              break;
            }
          }
        }
      }
    }

    if (score > 0) results.push({ course, score, reason });
  }
  return results.sort((a, b) => b.score - a.score || a.course.code.localeCompare(b.course.code));
}
