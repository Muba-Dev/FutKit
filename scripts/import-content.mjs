// Bulk importer for developer-curated FUTMINNA PDFs/PQs into Supabase.
// Usage: node scripts/import-content.mjs [sourceDir]
// Requires SUPABASE_SERVICE_ROLE_KEY in .env.local (server-only).

import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, extname, join, resolve } from 'node:path';

const root = process.cwd();
const env = Object.fromEntries(
  readFileSync(join(root, '.env.local'), 'utf8')
    .split(/\r?\n/)
    .filter(l => l.includes('=') && !l.trim().startsWith('#'))
    .map(l => {
      const i = l.indexOf('=');
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    })
);

const URL = env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE = env.SUPABASE_SERVICE_ROLE_KEY;
if (!URL || !SERVICE || SERVICE.startsWith('your-service-role-key')) {
  throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.');
}

const sourceDir = resolve(process.argv[2] || 'C:/Users/Mubar/OneDrive/Desktop/Futkit');

const HEADERS = {
  apikey: SERVICE,
  Authorization: `Bearer ${SERVICE}`,
};

async function api(path, init = {}) {
  const response = await fetch(`${URL}${path}`, {
    ...init,
    headers: { ...HEADERS, ...(init.headers || {}) },
  });
  const text = await response.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  if (!response.ok) {
    throw new Error(`${init.method || 'GET'} ${path} -> ${response.status}: ${typeof data === 'string' ? data.slice(0, 300) : JSON.stringify(data).slice(0, 300)}`);
  }
  return data;
}

// Normalise the course codes students use in file names to canonical codes.
const ALIASES = {
  MAT101: 'MTH101',
  MAT102: 'MTH102',
  MAT121: 'MTH121',
  MTH121: 'MTH121',
  IFT111: 'IFT111',
  IFT: 'IFT111',
  'PHY107/108': 'PHY107',
};

const COURSE_TITLES = {
  MTH101: 'Elementary Mathematics I',
  MTH102: 'Elementary Mathematics II',
  MTH121: 'Calculus and Number Theory',
  COS101: 'Introduction to Computer Science',
  IFT111: 'Introduction to Computer Systems',
  GST103: 'Nigerian Peoples and Culture',
  GST110: 'Use of English and Communication Skills I',
  GST111: 'Nigerian History and Culture',
  PHY101: 'General Physics I',
  PHY102: 'General Physics II',
  PHY107: 'Electricity and Magnetism',
  PHY108: 'Waves, Optics and Modern Physics',
  PHY123: 'General Physics II (Physics)',
  STA111: 'Descriptive Statistics',
  STA117: 'Probability and Statistics',
  GEN100: '100L General / Uncategorised Resources',
  SICT100: 'SICT 100L General Resources',
};

function detectCode(name) {
  const upper = name.toUpperCase();
  if (/PHY\s*107\s*[/_&-]\s*108/.test(upper)) return { code: 'PHY107', note: 'Contains PHY107 and PHY108; filed under PHY107' };
  const match = upper.match(/\b(GST|MAT|MTH|COS|IFT|PHY|STA|CSC)\s*[-_]?\s*(\d{3})\b/);
  if (match) {
    const raw = `${match[1]}${match[2]}`;
    return { code: ALIASES[raw] ?? raw, note: ALIASES[raw] && ALIASES[raw] !== raw ? `Normalised ${raw} -> ${ALIASES[raw]}` : undefined };
  }
  if (/\bIFT\b/.test(upper)) return { code: 'IFT111', note: 'Generic IFT resource; filed under IFT111' };
  if (/^M[2-5]\s+Unit/i.test(name)) return { code: 'GEN100', note: 'Ambiguous module code (M2-M5); needs review' };
  if (/SICT_100L_Timetable/i.test(name)) return { code: 'SICT100', note: 'Timetable / general SICT 100L resource' };
  return { code: 'GEN100', note: 'Uncategorised; needs review' };
}

function detectType(name) {
  const lower = name.toLowerCase();
  if (/timetable/.test(lower)) return 'revision';
  if (/lecture|handout|module|unit\s*1|intro to computer|descriptive statistics|\bnotes\b/.test(lower)) return 'note';
  return 'past_question';
}

function detectSession(name) {
  const year = name.match(/(20\d{2})\s*[-/]\s*(20)?(\d{2})/);
  if (year) return `${year[1]}/${year[3]}`;
  const single = name.match(/\b(20\d{2})\b/);
  return single ? single[1] : null;
}

const MIME = {
  '.pdf': 'application/pdf',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.pptx': 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  '.ppt': 'application/vnd.ms-powerpoint',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
};

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

async function main() {
  const files = walk(sourceDir).filter(f => MIME[extname(f).toLowerCase()]);
  console.log(`Found ${files.length} supported files in ${sourceDir}`);

  // Ensure the private bucket accepts the file types present in the import.
  const bucket = await api('/storage/v1/bucket/materials');
  const allowed = new Set(bucket.allowed_mime_types ?? []);
  for (const f of files) allowed.add(MIME[extname(f).toLowerCase()]);
  await api('/storage/v1/bucket/materials', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      public: false,
      file_size_limit: Math.max(bucket.file_size_limit ?? 0, 26214400),
      allowed_mime_types: [...allowed],
    }),
  });

  // Create a confirmed admin service account so all uploads have a valid owner.
  const adminEmail = 'admin@futkitstudy.com';
  const adminPassword = `FutKit-${Date.now().toString(36)}-Admin!`;
  const users = (await api('/auth/v1/admin/users')).users ?? [];
  let admin = users.find(u => u.email === adminEmail);
  if (!admin) {
    admin = await api('/auth/v1/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: adminEmail, password: adminPassword, email_confirm: true }),
    });
    console.log(`Created confirmed admin account: ${adminEmail} (password: ${adminPassword})`);
  } else {
    console.log(`Using existing admin account: ${adminEmail}`);
  }
  await api(`/rest/v1/profiles?id=eq.${admin.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
    body: JSON.stringify({ role: 'admin' }),
  });

  // Upsert courses used by the imported files.
  const detected = files.map(f => ({ path: f, name: basename(f), ...detectCode(basename(f)) }));
  const codes = [...new Set(detected.map(d => d.code))].sort();
  const school = await api('/rest/v1/schools?code=eq.SICT');
  const dept = await api(`/rest/v1/departments?school_id=eq.${school[0].id}&name=eq.${encodeURIComponent('Information Technology')}`);
  const departmentId = dept[0]?.id ?? null;

  for (const code of codes) {
    const lastDigit = Number(code.slice(-1));
    await api('/rest/v1/courses?on_conflict=code', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        code,
        title: COURSE_TITLES[code] ?? `${code} Course Resources`,
        units: 3,
        level: code === 'SICT100' || code === 'GEN100' ? '100L' : `${code.slice(-3, -2)}00L`,
        semester: lastDigit % 2 === 1 ? '1st' : '2nd',
        department_id: departmentId,
      }),
    });
  }
  const dbCourses = await api('/rest/v1/courses?select=id,code');
  const courseByCode = new Map(dbCourses.map(c => [c.code, c.id]));
  console.log(`Prepared ${codes.length} courses: ${codes.join(', ')}`);

  const report = { sourceDir, adminEmail, adminPassword, total: detected.length, uploaded: [], failed: [], notes: [] };

  for (const item of detected) {
    const mime = MIME[extname(item.name).toLowerCase()];
    const size = statSync(item.path).size;
    const storagePath = `import/${Date.now()}-${item.name.replace(/[^a-zA-Z0-9._-]+/g, '-')}`;
    try {
      await api(`/storage/v1/object/materials/${encodeURIComponent(storagePath).replace(/%2F/g, '/')}`, {
        method: 'POST',
        headers: { 'Content-Type': mime, 'x-upsert': 'true' },
        body: readFileSync(item.path),
      });
      const title = item.name.replace(/\.[^.]+$/, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();
      const inserted = await api('/rest/v1/materials', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify([{
          course_id: courseByCode.get(item.code),
          type: detectType(item.name),
          title,
          session: detectSession(item.name),
          file_path: storagePath,
          file_size_bytes: size,
          verified: true,
          verified_by: admin.id,
          verified_at: new Date().toISOString(),
          uploaded_by: admin.id,
        }]),
      });
      report.uploaded.push({ file: item.name, code: item.code, id: inserted[0]?.id, size, note: item.note });
      if (item.note) report.notes.push(`${item.name}: ${item.note}`);
    } catch (error) {
      report.failed.push({ file: item.name, code: item.code, error: error.message });
      console.error(`FAILED ${item.name}: ${error.message}`);
    }
  }

  writeFileSync(join(root, 'content', 'import-report.json'), JSON.stringify(report, null, 2));
  console.log(`\nImport complete: ${report.uploaded.length}/${report.total} uploaded, ${report.failed.length} failed.`);
  console.log(`Admin login for /admin: ${adminEmail} / ${adminPassword}`);
  if (report.notes.length) console.log('Review notes:\n - ' + report.notes.join('\n - '));
}

main().catch(e => { console.error(e); process.exit(1); });
