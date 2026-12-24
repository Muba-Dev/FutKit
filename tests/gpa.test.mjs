import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateGpaSummary,
  classifyCgpa,
  createCourse,
  defaultGpaState,
  gradeFromScore,
  GRADE_POINTS,
  predictRequiredGpa,
  sanitizeGpaState,
} from '../src/lib/gpa.ts';

const makeState = (overrides = {}) => ({
  ...defaultGpaState(),
  courses: [],
  prior: { cgpa: '', units: '' },
  target: { cgpa: '4.50', remainingUnits: '18' },
  ...overrides,
});

test('configurable 5.00 grade points and indicative score ranges', () => {
  assert.deepEqual(GRADE_POINTS, { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 });
  assert.equal(gradeFromScore(70), 'A');
  assert.equal(gradeFromScore(69), 'B');
  assert.equal(gradeFromScore(59), 'C');
  assert.equal(gradeFromScore(49), 'D');
  assert.equal(gradeFromScore(44), 'E');
  assert.equal(gradeFromScore(39), 'F');
  assert.equal(gradeFromScore(101), null);
});

test('empty rows and zero total units never produce NaN', () => {
  const summary = calculateGpaSummary(makeState({
    courses: [
      createCourse({ code: '', units: '', grade: 'A' }),
      createCourse({ code: 'MTH101', units: '0', grade: 'F' }),
    ],
  }));
  assert.equal(summary.semesterUnits, 0);
  assert.equal(summary.semesterGpa, null);
  assert.equal(summary.cgpa, null);
  assert.equal(summary.classification.label, 'Add your grades');
});

test('F grade earns 0 quality points but its units stay in the denominator', () => {
  const summary = calculateGpaSummary(makeState({
    courses: [
      createCourse({ code: 'MTH101', units: '3', grade: 'A' }),
      createCourse({ code: 'COS101', units: '3', grade: 'F' }),
    ],
  }));
  assert.equal(summary.semesterUnits, 6);
  assert.equal(summary.semesterPoints, 15);
  assert.equal(summary.semesterGpa, 2.5);
  assert.equal(summary.cgpa, 2.5);
});

test('prior CGPA is weighted by prior units in cumulative CGPA', () => {
  const summary = calculateGpaSummary(makeState({
    courses: [createCourse({ code: 'MTH101', units: '6', grade: 'B' })], // 6 × 4 = 24
    prior: { cgpa: '3.00', units: '30' }, // 30 × 3 = 90
  }));
  assert.equal(summary.priorUnits, 30);
  assert.equal(summary.priorPoints, 90);
  assert.equal(summary.cumulativeUnits, 36);
  assert.equal(summary.cumulativePoints, 114);
  assert.equal(summary.cgpa, 114 / 36);
});

test('incomplete or invalid prior values are excluded and flagged', () => {
  const incomplete = calculateGpaSummary(makeState({
    courses: [createCourse({ units: '3', grade: 'A' })],
    prior: { cgpa: '3.50', units: '' },
  }));
  assert.equal(incomplete.priorUnits, 0);
  assert.equal(incomplete.priorIncomplete, true);
  assert.equal(incomplete.cgpa, 5);

  const tooHigh = calculateGpaSummary(makeState({
    courses: [createCourse({ units: '3', grade: 'A' })],
    prior: { cgpa: '6.00', units: '30' },
  }));
  assert.equal(tooHigh.priorCgpaInvalid, true);
  assert.equal(tooHigh.cumulativeUnits, 3);
});

test('predictor uses the exact required-GPA formula', () => {
  const summary = calculateGpaSummary(makeState({
    courses: [createCourse({ units: '6', grade: 'B' })], // 24 pts / 6 units
    prior: { cgpa: '3.00', units: '30' }, // 90 pts / 30 units -> 114 / 36 = 3.1666...
  }));
  const prediction = predictRequiredGpa(summary, '3.50', '18');
  // (3.50 * (36 + 18) - 114) / 18 = (189 - 114) / 18 = 4.1666...
  assert.equal(prediction.tone, 'valid');
  assert.equal(prediction.requiredGpa, (3.5 * 54 - 114) / 18);
});

test('unreachable predictor target returns a clear warning', () => {
  const summary = calculateGpaSummary(makeState({
    courses: [createCourse({ units: '6', grade: 'C' })],
    prior: { cgpa: '2.00', units: '60' },
  }));
  const prediction = predictRequiredGpa(summary, '4.50', '6');
  assert.equal(prediction.tone, 'unreachable');
  assert.ok(prediction.requiredGpa > 5);
  assert.match(prediction.detail, /highest CGPA/);
});

test('targets above 5.00 or below 0 are flagged and clamped', () => {
  const summary = calculateGpaSummary(makeState({
    courses: [createCourse({ units: '6', grade: 'A' })],
  }));
  const high = predictRequiredGpa(summary, '6.50', '12');
  assert.equal(high.tone, 'warning');
  assert.equal(high.targetInvalid, true);
  assert.match(high.label, /capped at 5\.00/);

  const low = predictRequiredGpa(summary, '-1', '12');
  assert.equal(low.tone, 'invalid');
  assert.equal(low.targetInvalid, true);
});

test('indicative classification bands cover every threshold', () => {
  assert.equal(classifyCgpa(5.0, true).label, 'First Class');
  assert.equal(classifyCgpa(4.5, true).label, 'First Class');
  assert.equal(classifyCgpa(4.49, true).label, 'Second Class Upper (2:1)');
  assert.equal(classifyCgpa(3.5, true).label, 'Second Class Upper (2:1)');
  assert.equal(classifyCgpa(3.49, true).label, 'Second Class Lower (2:2)');
  assert.equal(classifyCgpa(2.4, true).label, 'Second Class Lower (2:2)');
  assert.equal(classifyCgpa(2.39, true).label, 'Third Class');
  assert.equal(classifyCgpa(1.5, true).label, 'Third Class');
  assert.equal(classifyCgpa(1.49, true).label, 'Pass');
  assert.equal(classifyCgpa(1.0, true).label, 'Pass');
  assert.equal(classifyCgpa(0.99, true).label, 'Probation / Fail warning');
});

test('retake policy assumption persists safely through sanitization', () => {
  const state = sanitizeGpaState({ ...defaultGpaState(), retakePolicy: 'replace-failed' });
  assert.equal(state.retakePolicy, 'replace-failed');
  assert.equal(sanitizeGpaState(null).retakePolicy, 'keep-failed');
});
