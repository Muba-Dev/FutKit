// Grading rules live in src/config/grading.ts (update there once the official
// FUTMINNA Student Handbook PDF is verified). This module contains the formulas.
import {
  DEGREE_CLASSIFICATION_BANDS,
  GRADE_POINTS,
  GRADE_SCORE_RANGES,
  GPA_GRADES,
  HANDBOOK_DISCLAIMER,
  MAX_GPA,
  RETAKE_POLICY,
  RETAKE_POLICY_OPTIONS,
  gradeFromScore,
  type ClassificationTone,
  type GpaGrade,
  type RetakePolicyMode,
} from '../config/grading.ts';

export { GRADE_POINTS, HANDBOOK_DISCLAIMER, MAX_GPA, GPA_GRADES };
export type { GpaGrade, RetakePolicyMode, ClassificationTone };
export { GRADE_SCORE_RANGES, gradeFromScore, DEGREE_CLASSIFICATION_BANDS, RETAKE_POLICY, RETAKE_POLICY_OPTIONS };

export const MAX_COURSE_UNITS = 30;
export const MAX_PRIOR_UNITS = 240;
export const MAX_REMAINING_UNITS = 120;

export type GpaCourse = {
  id: string;
  code: string;
  units: string; // kept as string so an empty field is distinguishable from 0
  grade: GpaGrade;
};

export type GpaPrior = {
  cgpa: string;
  units: string;
};

export type GpaTarget = {
  cgpa: string;
  remainingUnits: string;
};

export type GpaState = {
  courses: GpaCourse[];
  prior: GpaPrior;
  target: GpaTarget;
  retakePolicy: RetakePolicyMode;
};

export type CgpaTone = ClassificationTone;

export type CgpaClassification = {
  label: string;
  shortLabel: string;
  tone: CgpaTone;
};

export type GpaSummary = {
  semesterUnits: number;
  semesterPoints: number;
  semesterGpa: number | null;
  priorUnits: number;
  priorPoints: number;
  cumulativeUnits: number;
  cumulativePoints: number;
  cgpa: number | null;
  classification: CgpaClassification;
  priorIncomplete: boolean;
  priorCgpaInvalid: boolean;
  priorUnitsInvalid: boolean;
  invalidCourseUnits: boolean;
};

export type PredictionResult = {
  tone: 'valid' | 'warning' | 'unreachable' | 'invalid';
  label: string;
  detail: string;
  requiredGpa: number | null;
  maxAttainableCgpa: number | null;
  targetInvalid: boolean;
  unitsInvalid: boolean;
};

export type ParsedNumber = {
  value: number;
  valid: boolean;
  empty: boolean;
};

const EPSILON = 1e-9;

export function parseNonNegativeNumber(
  raw: string,
  max: number,
  integer = false
): ParsedNumber {
  const trimmed = raw.trim();
  if (!trimmed) return { value: 0, valid: true, empty: true };
  const n = Number(trimmed);
  if (!Number.isFinite(n) || n < 0 || n > max || (integer && !Number.isInteger(n))) {
    return { value: 0, valid: false, empty: false };
  }
  return { value: n, valid: true, empty: false };
}

export function createCourse(overrides: Partial<GpaCourse> = {}): GpaCourse {
  return {
    id: typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `course-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    code: '',
    units: '3',
    grade: 'A',
    ...overrides,
  };
}

export function defaultGpaState(): GpaState {
  return {
    courses: [
      createCourse({ code: 'MTH101', units: '3', grade: 'A' }),
      createCourse({ code: 'COS101', units: '3', grade: 'B' }),
    ],
    prior: { cgpa: '', units: '' },
    target: { cgpa: '4.50', remainingUnits: '18' },
    retakePolicy: RETAKE_POLICY.mode,
  };
}

export function sanitizeGpaState(value: unknown): GpaState {
  const fallback = defaultGpaState();
  if (!value || typeof value !== 'object') return fallback;
  const raw = value as Partial<GpaState>;
  const courses = Array.isArray(raw.courses)
    ? raw.courses.slice(0, 40).map(item => {
        const row = (item ?? {}) as Partial<GpaCourse>;
        const grade = GPA_GRADES.includes(row.grade as GpaGrade)
          ? (row.grade as GpaGrade)
          : 'A';
        return createCourse({
          id: typeof row.id === 'string' && row.id ? row.id : undefined,
          code: typeof row.code === 'string' ? row.code.slice(0, 16) : '',
          units: typeof row.units === 'string'
            ? row.units.slice(0, 4)
            : typeof row.units === 'number' && Number.isFinite(row.units)
              ? String(Math.max(0, Math.min(MAX_COURSE_UNITS, Math.trunc(row.units))))
              : '',
          grade,
        });
      })
    : fallback.courses;

  const prior = raw.prior && typeof raw.prior === 'object' ? raw.prior : fallback.prior;
  const target = raw.target && typeof raw.target === 'object' ? raw.target : fallback.target;

  return {
    courses: courses.length ? courses : [createCourse()],
    prior: {
      cgpa: typeof prior.cgpa === 'string' ? prior.cgpa.slice(0, 6) : '',
      units: typeof prior.units === 'string' ? prior.units.slice(0, 5) : '',
    },
    target: {
      cgpa: typeof target.cgpa === 'string' ? target.cgpa.slice(0, 6) : '4.50',
      remainingUnits: typeof target.remainingUnits === 'string' ? target.remainingUnits.slice(0, 5) : '18',
    },
    retakePolicy: raw.retakePolicy === 'replace-failed' ? 'replace-failed' : 'keep-failed',
  };
}

export function classifyCgpa(cgpa: number | null, hasUnits: boolean): CgpaClassification {
  if (cgpa === null || !hasUnits) {
    return { label: 'Add your grades', shortLabel: 'No grades yet', tone: 'slate' };
  }
  const band = DEGREE_CLASSIFICATION_BANDS.find(
    b => cgpa >= b.min - EPSILON && cgpa <= b.max + EPSILON
  );
  return band
    ? { label: band.label, shortLabel: band.shortLabel, tone: band.tone }
    : { label: 'Probation / Fail warning', shortLabel: 'Probation', tone: 'rose' };
}

export function calculateGpaSummary(state: GpaState): GpaSummary {
  let semesterUnits = 0;
  let semesterPoints = 0;
  let invalidCourseUnits = false;

  for (const course of state.courses) {
    const units = parseNonNegativeNumber(course.units, MAX_COURSE_UNITS);
    if (!units.valid) {
      invalidCourseUnits = true;
      continue;
    }
    if (units.value <= 0) continue;
    semesterUnits += units.value;
    semesterPoints += units.value * GRADE_POINTS[course.grade];
  }

  const priorCgpa = parseNonNegativeNumber(state.prior.cgpa, MAX_GPA);
  const priorUnits = parseNonNegativeNumber(state.prior.units, MAX_PRIOR_UNITS, true);
  const priorCgpaInvalid = state.prior.cgpa.trim() !== '' && !priorCgpa.valid;
  const priorUnitsInvalid = state.prior.units.trim() !== '' && !priorUnits.valid;
  const priorIncomplete = (!priorUnits.empty && priorUnits.value > 0 && (priorCgpa.empty || priorCgpaInvalid)) ||
    (!priorCgpa.empty && (priorUnits.empty || priorUnitsInvalid));

  // Only carry prior units into the cumulative calculation when both values are supplied and valid.
  const includePrior = priorCgpa.valid && priorUnits.valid && !priorCgpa.empty && !priorUnits.empty && priorUnits.value > 0;
  const countedPriorUnits = includePrior ? priorUnits.value : 0;
  const countedPriorPoints = includePrior ? priorCgpa.value * priorUnits.value : 0;

  const cumulativeUnits = semesterUnits + countedPriorUnits;
  const cumulativePoints = semesterPoints + countedPriorPoints;
  const semesterGpa = semesterUnits > 0 ? semesterPoints / semesterUnits : null;
  const cgpa = cumulativeUnits > 0 ? cumulativePoints / cumulativeUnits : null;

  return {
    semesterUnits,
    semesterPoints,
    semesterGpa,
    priorUnits: countedPriorUnits,
    priorPoints: countedPriorPoints,
    cumulativeUnits,
    cumulativePoints,
    cgpa,
    classification: classifyCgpa(cgpa, cumulativeUnits > 0),
    priorIncomplete,
    priorCgpaInvalid,
    priorUnitsInvalid,
    invalidCourseUnits,
  };
}

export function predictRequiredGpa(
  summary: GpaSummary,
  targetRaw: string,
  remainingUnitsRaw: string
): PredictionResult {
  const base: PredictionResult = {
    tone: 'invalid',
    label: '',
    detail: '',
    requiredGpa: null,
    maxAttainableCgpa: null,
    targetInvalid: false,
    unitsInvalid: false,
  };

  const targetNumber = Number(targetRaw.trim());
  const targetEmpty = !targetRaw.trim();
  const targetOutOfRange = !targetEmpty && (!Number.isFinite(targetNumber) || targetNumber < 0);
  const targetAboveMax = Number.isFinite(targetNumber) && targetNumber > MAX_GPA + EPSILON;
  const remaining = parseNonNegativeNumber(remainingUnitsRaw, MAX_REMAINING_UNITS, true);
  const unitsInvalid = remainingUnitsRaw.trim() === '' || !remaining.valid || remaining.value < 1;

  if (targetOutOfRange || targetEmpty) {
    return {
      ...base,
      targetInvalid: true,
      label: 'Enter a valid target CGPA',
      detail: 'Use a number from 0.00 to 5.00 on the FUTMINNA 5.00 scale.',
    };
  }

  if (unitsInvalid) {
    return {
      ...base,
      targetInvalid: targetAboveMax,
      unitsInvalid: true,
      label: 'Enter at least 1 whole credit unit',
      detail: 'Add the total units you plan to take next semester to see the required GPA.',
    };
  }

  // Clamp targets above 5.00 so the student still gets a meaningful, clearly-flagged result.
  const effectiveTarget = targetAboveMax ? MAX_GPA : targetNumber;
  const remainingUnits = remaining.value;
  const totalUnits = summary.cumulativeUnits + remainingUnits;
  const requiredGpa = totalUnits > 0
    ? (effectiveTarget * totalUnits - summary.cumulativePoints) / remainingUnits
    : 0;
  const maxAttainableCgpa = totalUnits > 0
    ? (summary.cumulativePoints + MAX_GPA * remainingUnits) / totalUnits
    : 0;

  if (targetAboveMax) {
    return {
      ...base,
      tone: 'warning',
      targetInvalid: true,
      requiredGpa: Math.max(0, Math.min(MAX_GPA, requiredGpa)),
      maxAttainableCgpa,
      label: 'Target capped at 5.00 / 5.00',
      detail: `5.00 is the highest possible CGPA. To finish at 5.00, you need ${Math.max(0, requiredGpa).toFixed(2)} / 5.00 next semester.`,
    };
  }

  if (requiredGpa > MAX_GPA + EPSILON) {
    return {
      ...base,
      tone: 'unreachable',
      requiredGpa,
      maxAttainableCgpa,
      label: 'Target not reachable next semester',
      detail: `You would need ${requiredGpa.toFixed(2)} / 5.00. Even with a perfect 5.00 over ${remainingUnits} units, your highest CGPA is ${maxAttainableCgpa.toFixed(2)}.`,
    };
  }

  const clampedRequired = Math.max(0, requiredGpa);
  if (clampedRequired <= EPSILON) {
    return {
      ...base,
      tone: 'valid',
      requiredGpa: 0,
      maxAttainableCgpa,
      label: 'Target already secured',
      detail: `Your current ${summary.cgpa?.toFixed(2) ?? '0.00'} CGPA already meets ${effectiveTarget.toFixed(2)}. Any graded units keep you on track.`,
    };
  }

  return {
    ...base,
    tone: 'valid',
    requiredGpa: clampedRequired,
    maxAttainableCgpa,
    label: `${clampedRequired.toFixed(2)} / 5.00 required`,
    detail: `Minimum GPA next semester over ${remainingUnits} units to reach ${effectiveTarget.toFixed(2)} overall${clampedRequired >= 4.5 ? ' — First Class-level performance.' : '.'}`,
  };
}

export type GpaScope = {
  school: string;
  department: string;
  level: string;
  semester: string;
};

export function gpaScopeKey(scope: GpaScope): string {
  return [scope.school, scope.department, scope.level, scope.semester]
    .join('-')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function gpaStorageKey(scope: GpaScope): string {
  return `futkit:gpa:${gpaScopeKey(scope)}`;
}

export function gpaSavedKey(scope: GpaScope): string {
  return `futkit:gpa-saved:${gpaScopeKey(scope)}`;
}

export function formatGpaSummary(
  state: GpaState,
  summary: GpaSummary,
  prediction: PredictionResult,
  scope: GpaScope
): string {
  const lines = [
    'FUTKIT · GPA & CGPA Summary',
    'Independent study companion for FUTMINNA students',
    `Profile: ${scope.school} · ${scope.department} · ${scope.level} · ${scope.semester} semester`,
    '',
    `Semester GPA: ${summary.semesterGpa !== null ? summary.semesterGpa.toFixed(2) : '—'} / 5.00 (${summary.semesterUnits} units)`,
    `Cumulative CGPA: ${summary.cgpa !== null ? summary.cgpa.toFixed(2) : '—'} / 5.00 (${summary.cumulativeUnits} units)`,
    `Classification: ${summary.classification.label} (${HANDBOOK_DISCLAIMER})`,
    `Carryover/retake assumption: ${state.retakePolicy === 'replace-failed' ? 'Replace failed attempt on pass' : 'Keep failed attempt in denominator'} (unverified — confirm in official Student Handbook)`,
  ];

  if (summary.priorUnits > 0) {
    lines.push(`Prior cumulative: ${summary.priorPoints / summary.priorUnits > 0 ? (summary.priorPoints / summary.priorUnits).toFixed(2) : '0.00'} CGPA over ${summary.priorUnits} units`);
  }

  lines.push('', 'Courses:');
  state.courses.forEach((course, i) => {
    const units = parseNonNegativeNumber(course.units, MAX_COURSE_UNITS).value;
    const points = units * GRADE_POINTS[course.grade];
    lines.push(`  ${i + 1}. ${course.code.trim() || 'Unnamed'} — ${units} units × ${course.grade} (${GRADE_POINTS[course.grade]} pts) = ${points} pts`);
  });

  lines.push('', 'Target predictor:', `${prediction.label} — ${prediction.detail}`);
  return lines.join('\n');
}
