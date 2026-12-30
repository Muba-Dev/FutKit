import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { searchCourses, editDistance } from '../src/lib/search.ts';
import { applyBackup, collectBackup, parseBackup } from '../src/lib/backup.ts';
import { aggregateTopicScores, questionKey, scoreTopics } from '../src/lib/cbt-history.ts';

const courses = [
  { code: 'MTH101', title: 'Elementary Mathematics I' },
  { code: 'CHM101', title: 'General Chemistry I' },
  { code: 'GEN100', title: '100L General / Uncategorised Resources' },
  { code: 'COS101', title: 'Introduction to Computer Science' },
];
const materials = [
  { courseCode: 'CHM101', title: 'Moles and stoichiometry handout', topic: 'Stoichiometry' },
];

test('fuzzy search handles codes, spaces, typos and material keywords', () => {
  assert.equal(searchCourses('MTH101', courses)[0].course.code, 'MTH101');
  assert.equal(searchCourses('mth 101', courses)[0].course.code, 'MTH101');
  assert.equal(searchCourses('chm101', courses)[0].course.code, 'CHM101');
  assert.equal(searchCourses('stoichometry', courses, materials)[0].course.code, 'CHM101');
  assert.equal(searchCourses('stoichiometry', courses, materials)[0].reason, 'Material match');
  assert.equal(searchCourses('elementary mathematics', courses)[0].course.code, 'MTH101');
  assert.equal(editDistance('chm101', 'chm10l', 2), 1);
  assert.equal(searchCourses('zzzz999', courses).length, 0);
  assert.equal(searchCourses('', courses).length, courses.length);
});

function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    key(i) { return [...map.keys()][i] ?? null; },
    getItem(k) { return map.has(k) ? map.get(k) : null; },
    setItem(k, v) { map.set(k, String(v)); },
    removeItem(k) { map.delete(k); },
  };
}

test('backup exports and restores only FUTKIT keys', () => {
  const origin = memoryStorage({
    'futkit:bookmarks': '["MTH101"]',
    'other-app:token': 'secret',
  });
  const payload = collectBackup(origin, new Date('2026-12-27T00:00:00Z'));
  assert.equal(payload.app, 'FUTKIT');
  assert.deepEqual(payload.data['futkit:bookmarks'], ['MTH101']);
  assert.equal(payload.data['other-app:token'], undefined);
  assert.equal(payload.exportedAt, '2026-12-27T00:00:00.000Z');

  const restored = memoryStorage({ 'futkit:old': '"clear me"', 'unrelated': 'keep me' });
  const count = applyBackup(parseBackup(JSON.stringify(payload)), restored);
  assert.equal(count, 1);
  assert.equal(restored.getItem('futkit:old'), null);
  assert.equal(restored.getItem('futkit:bookmarks'), '["MTH101"]');
  assert.equal(restored.getItem('unrelated'), 'keep me');
});

test('backup rejects malformed or foreign files', () => {
  assert.throws(() => parseBackup('{not json'), /valid FUTKIT backup/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'OTHER', version: 1, data: {} })), /compatible/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'FUTKIT', version: 99, data: {} })), /compatible/);
  assert.throws(() => parseBackup(JSON.stringify({ app: 'FUTKIT', version: 1, data: { 'evil:key': 1 } })), /unsupported storage key/);
});

test('topic scorecard and missed question aggregation', () => {
  const test = [
    { id: 'q1', topic: 'Limits', prompt: 'A' },
    { id: 'q2', topic: 'Limits', prompt: 'B' },
    { id: 'q3', topic: 'Sets', prompt: 'C' },
  ];
  const missed = [test[0]];
  const scores = scoreTopics(test, missed);
  assert.deepEqual(scores, [
    { topic: 'Limits', total: 2, correct: 1, percent: 50 },
    { topic: 'Sets', total: 1, correct: 1, percent: 100 },
  ]);
  assert.equal(questionKey(test[0]), 'q1');
  const history = [
    { at: '2026-12-27', mode: 'Exam mode', score: 66, total: 3, topics: scores, missed: ['q1'] },
    { at: '2026-12-26', mode: 'Practice mode', score: 33, total: 3, topics: [
      { topic: 'Limits', total: 2, correct: 0, percent: 0 },
      { topic: 'Sets', total: 1, correct: 1, percent: 100 },
    ], missed: ['q1', 'q2'] },
  ];
  const aggregate = aggregateTopicScores(history);
  assert.equal(aggregate[0].topic, 'Limits');
  assert.equal(aggregate[0].percent, 25);
  assert.equal(aggregate[1].topic, 'Sets');
  assert.equal(aggregate[1].percent, 100);
});

test('P0 UX wiring is present across the app', async () => {
  const read = p => readFile(p, 'utf8');
  const [pwa, app, cbt, hub, courses, detail, card, restore, portal, drafts, setup] = await Promise.all([
    read('src/components/pwa-install.tsx'),
    read('src/components/futkit-app.tsx'),
    read('src/components/features/cbt/cbt-screen.tsx'),
    read('src/components/features/hub/hub-screen.tsx'),
    read('src/components/features/courses/courses-screen.tsx'),
    read('src/components/features/courses/course-detail-screen.tsx'),
    read('src/components/features/courses/course-card.tsx'),
    read('src/components/features/tools/backup-restore.tsx'),
    read('src/components/features/admin/supabase-admin-portal.tsx'),
    read('src/components/features/admin/course-rep-drafts.tsx'),
    read('src/components/features/cbt/cbt-modals.tsx'),
  ]);
  assert.match(pwa, /aria-label="Install FUTKIT"/);
  assert.match(pwa, /bottom-\[calc\(4\.5rem\+env\(safe-area-inset-bottom\)\+0\.5rem\)\]/);
  assert.match(pwa, /pathname\?\.startsWith\("\/cbt\/"\)/);
  assert.match(card, /aria-pressed=\{saved\}/);
  assert.match(card, /aria-label=\{saved/);
  assert.match(courses, /searchCourses|reason/);
  assert.match(detail, /No verified notes for|No solved past questions for/);
  assert.match(hub, /resumeTarget/);
  assert.match(hub, /weakTopics/);
  assert.match(app, /finishTest\(true\)/);
  assert.match(app, /function requestFinish\(\)/);
  assert.match(app, /flagged=\{flags\.length\}/);
  assert.match(app, /recordAttempt/);
  assert.match(cbt, /Missed Questions/);
  assert.match(cbt, /Topic scorecard/);
  assert.match(cbt, /no instant feedback/);
  assert.match(cbt, /!justify-start gap-3 px-4 py-3/);
  assert.match(cbt, /aria-label="Test completion"/);
  assert.match(cbt, /ArrowLeft/);
  assert.match(setup, /onShowFeedbackChange/);
  assert.match(setup, /flagged: number/);
  assert.match(setup, /automatic submission at 0:00/);
  assert.match(restore, /Download backup/);
  assert.match(restore, /Restore from backup/);
  assert.match(portal, /verified/);
  assert.match(drafts, /Not visible to students until an admin verifies/);
});
