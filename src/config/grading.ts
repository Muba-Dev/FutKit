// Single source of truth for FUTKIT's FUTMINNA 5.00 grading rules.
// Update this file once the official FUTMINNA Student Handbook PDF is verified
// (grade points, score ranges, classification bands, and carryover/retake policy).

export const GRADE_POINTS = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  F: 0,
} as const;

export type GpaGrade = keyof typeof GRADE_POINTS;
export const GPA_GRADES = Object.keys(GRADE_POINTS) as GpaGrade[];
export const MAX_GPA = GRADE_POINTS.A;

/** Reference score ranges — indicative only; confirm against the official handbook. */
export const GRADE_SCORE_RANGES: Record<GpaGrade, { min: number; max: number }> = {
  A: { min: 70, max: 100 },
  B: { min: 60, max: 69 },
  C: { min: 50, max: 59 },
  D: { min: 45, max: 49 },
  E: { min: 40, max: 44 },
  F: { min: 0, max: 39 },
};

export function gradeFromScore(score: number): GpaGrade | null {
  if (!Number.isFinite(score) || score < 0 || score > 100) return null;
  for (const grade of GPA_GRADES) {
    const range = GRADE_SCORE_RANGES[grade];
    if (score >= range.min && score <= range.max) return grade;
  }
  return null;
}

export type ClassificationTone = 'emerald' | 'indigo' | 'amber' | 'slate' | 'rose';

export type ClassificationBand = {
  min: number;
  max: number;
  label: string;
  shortLabel: string;
  tone: ClassificationTone;
};

/** Indicative degree classification bands on the 5.00 scale. */
export const DEGREE_CLASSIFICATION_BANDS: ClassificationBand[] = [
  { min: 4.50, max: 5.00, label: 'First Class', shortLabel: 'First Class', tone: 'emerald' },
  { min: 3.50, max: 4.4999, label: 'Second Class Upper (2:1)', shortLabel: '2:1', tone: 'indigo' },
  { min: 2.40, max: 3.4999, label: 'Second Class Lower (2:2)', shortLabel: '2:2', tone: 'amber' },
  { min: 1.50, max: 2.3999, label: 'Third Class', shortLabel: 'Third Class', tone: 'amber' },
  { min: 1.00, max: 1.4999, label: 'Pass', shortLabel: 'Pass', tone: 'slate' },
  { min: 0, max: 0.9999, label: 'Probation / Fail warning', shortLabel: 'Probation', tone: 'rose' },
];

export const HANDBOOK_DISCLAIMER = 'Indicative (verify against your official FUTMINNA Student Handbook)';

export type RetakePolicyMode = 'keep-failed' | 'replace-failed';

/**
 * Carryover / retake placeholder policy.
 * `keep-failed`: a failed F attempt remains in the cumulative denominator.
 * `replace-failed`: when a course is retaken and passed, the earlier failed attempt is excluded
 *   from cumulative units/points (enter prior CGPA/units excluding the replaced attempt).
 * Confirm the exact FUTMINNA rule from the official Student Handbook before finalizing.
 */
export const RETAKE_POLICY: {
  mode: RetakePolicyMode;
  confirmed: boolean;
  note: string;
} = {
  mode: 'keep-failed',
  confirmed: false,
  note: 'Placeholder assumption: failed F attempts stay in the cumulative denominator. Confirm the official FUTMINNA carryover/retake rule in your Student Handbook before relying on this for graduation planning.',
};

export const RETAKE_POLICY_OPTIONS: { mode: RetakePolicyMode; label: string; hint: string }[] = [
  {
    mode: 'keep-failed',
    label: 'Keep failed attempt in denominator',
    hint: 'Failed F attempts remain counted in prior CGPA and units.',
  },
  {
    mode: 'replace-failed',
    label: 'Replace failed attempt on pass',
    hint: 'Enter prior units/CGPA excluding any retaken course you are replacing.',
  },
];
