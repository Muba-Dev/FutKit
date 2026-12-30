export type Screen = 'landing' | 'hub' | 'courses' | 'course' | 'cbt' | 'tools' | 'rep'
export type Profile = { school: string; department: string; level: string; semester: string }
export type Course = { code: string; title: string; units: number; level: string; semester: string; school: string; cbt: boolean }
export type Note = { id: string; courseCode?: string; topic?: string; title: string; week: string; body: string }
export type Question = { id?: string; courseCode?: string; topic: string; prompt: string; options: string[]; answer: number; explain: string }
export type MistakeBankEntry = { question: Question; streak: number }
export type CbtRun = { items: number[]; idx: number; answers: Record<number, number>; flags: number[]; mode: string; showFeedback?: boolean; deadline: number; stage: 'active' | 'results' }
export type CbtSnapshot = { run: CbtRun | null; attempts: number[] }

export const screens = [
  { id: 'landing', name: 'Landing', icon: 'home', desc: 'Search first. No account.' },
  { id: 'hub', name: 'My Hub', icon: 'grid', desc: 'Resume and see what’s next.' },
  { id: 'courses', name: 'Course directory', icon: 'layers', desc: 'Find the right semester.' },
  { id: 'course', name: 'Course hub', icon: 'book', desc: 'Four ways to study.' },
  { id: 'cbt', name: 'CBT simulator', icon: 'zap', desc: 'Set up, test, review.' },
  { id: 'tools', name: 'Student tools', icon: 'tools', desc: 'CGPA and offline library.' },
  { id: 'rep', name: 'Rep portal', icon: 'upload', desc: 'Separate staff entry.' },
] as const

export const navItems = [
  { name: 'My Hub', to: 'hub', icon: 'grid' },
  { name: 'Courses', to: 'courses', icon: 'book' },
  { name: 'CBT', to: 'cbt', icon: 'zap' },
  { name: 'Tools', to: 'tools', icon: 'tools' },
] as const

export const emptyFilter = { school: 'All schools', level: 'All levels', semester: 'All semesters' }
export const brandMark = '/futkit.svg'
export const tabs = ['Notes & handouts', 'Solved questions', 'CBT practice', 'Revision sheet']
export const seed = [{ code: 'MTH101', units: 3, grade: 'A' }, { code: 'COS101', units: 3, grade: 'B' }]
export const gradePoints: Record<string, number> = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 }

export const schools = ['SEET', 'SICT', 'SIPET', 'SET', 'SPS', 'SLS', 'SAAT', 'SSTE', 'SIT']
export const departments: Record<string, string[]> = {
  SEET: ['Electrical Engineering', 'Mechanical Engineering'],
  SICT: ['Computer Science', 'Cyber Security'],
  SIPET: ['Chemical Engineering', 'Agricultural Engineering'],
  SET: ['Architecture', 'Estate Management'],
  SPS: ['Mathematics', 'Physics'],
  SLS: ['Biochemistry', 'Microbiology'],
  SAAT: ['Agriculture', 'Food Science'],
  SSTE: ['Science Education', 'Technology Education'],
  SIT: ['Information Technology', 'Library and Information Technology'],
}
export const levels = ['100L', '200L', '300L', '400L']

export const catalog: Course[] = [
  { code: 'MTH101', title: 'Elementary Mathematics I', units: 3, level: '100L', semester: '1st', school: 'All', cbt: true },
  { code: 'COS101', title: 'Introduction to Computer Science', units: 3, level: '100L', semester: '1st', school: 'SICT', cbt: true },
  { code: 'GST111', title: 'Communication in English I', units: 2, level: '100L', semester: '1st', school: 'All', cbt: true },
  { code: 'CHM101', title: 'General Chemistry I', units: 3, level: '100L', semester: '1st', school: 'SPS', cbt: true },
  { code: 'PHY102', title: 'General Physics II', units: 2, level: '100L', semester: '2nd', school: 'All', cbt: false },
  { code: 'CSC201', title: 'Computer Programming I', units: 3, level: '200L', semester: '1st', school: 'SICT', cbt: false },
]

export const notes: Note[] = [
  {
    id: 'limits',
    title: 'Limits and continuity',
    week: 'Week 04 · Lecture notes',
    body: 'A limit describes the value a function approaches as its input approaches a point. For a continuous function, substitute the input directly to find the limit.\n\nWorked example: Find the limit of (x² − 4)/(x − 2) as x approaches 2. Direct substitution gives 0/0. Factor the numerator as (x − 2)(x + 2), then cancel x − 2 for x ≠ 2. The expression approaches 4.',
  },
  {
    id: 'algebra',
    title: 'Sets and algebra',
    week: 'Week 02 · Revision handout',
    body: 'A set is a collection of distinct objects. The intersection A ∩ B contains only the elements shared by both sets, while the union A ∪ B includes every element from either set.\n\nWorked example: If A = {1, 2, 3} and B = {2, 3, 4}, then A ∩ B = {2, 3} and A ∪ B = {1, 2, 3, 4}.',
  },
  {
    id: 'number-systems',
    courseCode: 'COS101',
    topic: 'Number Systems',
    title: 'Number systems and binary conversion',
    week: 'Week 01 · Starter notes',
    body: 'A binary number uses base 2. Convert a decimal number by repeatedly dividing by 2 and recording the remainders in reverse order.\n\nWorked example: 13 decimal = 1101 binary because 13 ÷ 2 gives remainders 1, 0, 1, 1, read from bottom to top.',
  },
  {
    id: 'algorithms',
    courseCode: 'COS101',
    topic: 'Algorithms',
    title: 'Algorithms and flow control',
    week: 'Week 02 · Starter notes',
    body: 'An algorithm is a finite, ordered sequence of steps that solves a problem. A good algorithm is clear, has input and output, and terminates.\n\nWorked example: To find the larger of two numbers, compare them; if the first is greater, output it, otherwise output the second.',
  },
  {
    id: 'atomic-structure',
    courseCode: 'CHM101',
    topic: 'Atomic Structure',
    title: 'Atomic structure and electron shells',
    week: 'Week 01 · Starter notes',
    body: 'The atomic number equals the number of protons. In a neutral atom it also equals the number of electrons.\n\nWorked example: Sodium has atomic number 11, so a neutral sodium atom contains 11 protons and 11 electrons.',
  },
  {
    id: 'stoichiometry',
    courseCode: 'CHM101',
    topic: 'Stoichiometry',
    title: 'Moles and reacting masses',
    week: 'Week 03 · Starter notes',
    body: 'A mole contains Avogadro’s number of particles. Mass (g) = amount (mol) × molar mass (g mol⁻¹).\n\nWorked example: 2 mol of CO₂ has a mass of 2 × 44 = 88 g.',
  },
]

export const questions: Question[] = [
  { id: 'mth-limits-1', courseCode: 'MTH101', topic: 'Limits', prompt: 'Evaluate lim(x→2) (x² − 4)/(x − 2).', options: ['2', '3', '4', 'The limit does not exist'], answer: 2, explain: 'Factor x² − 4 as (x − 2)(x + 2). For x ≠ 2, cancel x − 2 and take the limit of x + 2, which is 4.' },
  { id: 'mth-algebra-1', courseCode: 'MTH101', topic: 'Algebra', prompt: 'If 3x − 5 = 10, what is x?', options: ['3', '5', '10', '15'], answer: 1, explain: 'Add 5 to both sides and divide by 3: x = 15 ÷ 3 = 5.' },
  { id: 'mth-sets-1', courseCode: 'MTH101', topic: 'Sets', prompt: 'Find A ∩ B if A = {1, 2, 3} and B = {2, 3, 4}.', options: ['{1, 4}', '{1, 2, 3, 4}', '{3, 4}', '{2, 3}'], answer: 3, explain: 'The intersection contains only the elements that appear in both sets: 2 and 3.' },
  { id: 'cos-binary-1', courseCode: 'COS101', topic: 'Number Systems', prompt: 'What is the binary representation of decimal 13?', options: ['1011', '1101', '1110', '1001'], answer: 1, explain: 'Repeated division by 2 gives remainders 1, 0, 1, 1; read from bottom to top as 1101.' },
  { id: 'cos-algorithm-1', courseCode: 'COS101', topic: 'Algorithms', prompt: 'Which property is essential for an algorithm?', options: ['It must use a computer', 'It must terminate', 'It must include a loop', 'It must use variables'], answer: 1, explain: 'An algorithm must be finite and terminate after a definite number of steps.' },
  { id: 'cos-binary-2', courseCode: 'COS101', topic: 'Number Systems', prompt: 'How many bits are in one nibble?', options: ['2', '4', '8', '16'], answer: 1, explain: 'A nibble is four bits; a byte is eight bits.' },
  { id: 'gst111-grammar-1', courseCode: 'GST111', topic: 'Grammar', prompt: 'Choose the option that best completes the sentence: "Neither the lecturer nor the students ___ present."', options: ['was', 'were', 'is', 'be'], answer: 1, explain: 'With "neither...nor", the verb agrees with the nearer subject ("students"), so "were" is correct.' },
  { id: 'gst111-comprehension-1', courseCode: 'GST111', topic: 'Reading Skills', prompt: 'Which reading skill is best for quickly finding a specific fact in a passage?', options: ['Skimming', 'Scanning', 'Extensive reading', 'Critical reading'], answer: 1, explain: 'Scanning is used to locate specific information quickly, while skimming gives the general idea.' },
  { id: 'gst111-writing-1', courseCode: 'GST111', topic: 'Writing', prompt: 'Which of the following is the most appropriate closing for a formal letter?', options: ['Yours sincerely,', 'Later,', 'Cheers,', 'See ya,'], answer: 0, explain: '“Yours sincerely,” is a standard formal letter closing.' },
  { id: 'chm-electrons-1', courseCode: 'CHM101', topic: 'Atomic Structure', prompt: 'A neutral atom of sodium has atomic number 11. How many electrons does it contain?', options: ['10', '11', '12', '23'], answer: 1, explain: 'In a neutral atom, proton and electron counts are equal, so there are 11 electrons.' },
  { id: 'chm-mole-1', courseCode: 'CHM101', topic: 'Stoichiometry', prompt: 'What mass is present in 2 mol of carbon dioxide (CO₂, Mr = 44)?', options: ['22 g', '44 g', '88 g', '132 g'], answer: 2, explain: 'Mass = amount × molar mass = 2 × 44 = 88 g.' },
  { id: 'chm-mole-2', courseCode: 'CHM101', topic: 'Stoichiometry', prompt: 'How many moles are in 36 g of water (H₂O, Mr = 18)?', options: ['0.5 mol', '1 mol', '2 mol', '18 mol'], answer: 2, explain: 'Amount = mass ÷ molar mass = 36 ÷ 18 = 2 mol.' },
]

export function noteSize(note: Note) { return `${new TextEncoder().encode(note.body).length} B` }

export function stored<T,>(key: string, fallback: T): T {
  try {
    const current = localStorage.getItem(`futkit:${key}`)
    const previous = current === null ? localStorage.getItem(`fut-study:${key}`) : null
    if (previous !== null) localStorage.setItem(`futkit:${key}`, previous)
    const value = current ?? previous
    return value === null ? fallback : JSON.parse(value)
  } catch { return fallback }
}

export function saveLocal(key: string, value: unknown) {
  try { localStorage.setItem(`futkit:${key}`, JSON.stringify(value)); return '' }
  catch (error) {
    return error instanceof DOMException && (error.name === 'QuotaExceededError' || error.name === 'NS_ERROR_DOM_QUOTA_REACHED')
      ? 'Browser storage is full. Remove saved items or free up browser storage, then try again.'
      : 'Browser storage is unavailable. Allow site storage in your browser and try again.'
  }
}

export function write(key: string, value: unknown) { return !saveLocal(key, value) }

export function restoreCbt(): CbtSnapshot {
  const state = stored<CbtSnapshot>('cbt', { run: null, attempts: [] })
  const run = state?.run
  const attempts = Array.isArray(state?.attempts) ? state.attempts.filter(n => Number.isFinite(n) && n >= 0 && n <= 100) : []
  if (!run || !Array.isArray(run.items) || !run.items.length || !run.items.every(i => Number.isInteger(i) && questions[i]) ||
    !run.answers || !Array.isArray(run.flags) || !Number.isInteger(run.idx) || run.idx < 0 || run.idx >= run.items.length ||
    !['Practice mode', 'Exam mode'].includes(run.mode) || !Number.isFinite(run.deadline) || !['active', 'results'].includes(run.stage)) return { run: null, attempts }
  return { run, attempts }
}

export function predictCgpa(targetInput: string, unitsInput: string, credits: number, points: number) {
  const target = Number(targetInput)
  const units = Number(unitsInput)
  const invalidTarget = !targetInput.trim() || !Number.isFinite(target) || target < 0 || target > 5
  const invalidUnits = !Number.isSafeInteger(units) || units < 1
  if (invalidTarget) return { invalidTarget, invalidUnits, tone: 'invalid', label: 'Enter a target from 0.00 to 5.00.', detail: '5.00 is the highest possible cumulative GPA.' }
  if (invalidUnits) return { invalidTarget, invalidUnits, tone: 'invalid', label: 'Enter at least 1 whole credit unit.', detail: 'Use the total units you plan to take next semester.' }
  const max = (points + 5 * units) / (credits + units)
  const need = (target * (credits + units) - points) / units
  if (need > 5 + 1e-9) {
    const attainable = Math.floor((max + 1e-9) * 100) / 100
    return { invalidTarget, invalidUnits, tone: 'unreachable', label: 'Target not reachable next semester', detail: `Even with a 5.00 next semester, the highest two-decimal target you can reach is ${attainable.toFixed(2)} with ${units} units.` }
  }
  const minimum = Math.min(5, Math.ceil((Math.max(0, need) - 1e-9) * 100) / 100)
  return { invalidTarget, invalidUnits, tone: 'valid', label: `${minimum.toFixed(2)} / 5.00 required`, detail: 'Minimum next-semester GPA, rounded up to two decimals.' }
}

export const routeForScreen: Record<Screen, string> = {
  landing: '/',
  hub: '/hub',
  courses: '/courses',
  course: '/courses/mth101',
  cbt: '/cbt/mth101',
  tools: '/tools',
  rep: '/admin',
}

export const screenFromPath = (path: string): Screen => {
  if (path === '/' || path === '') return 'landing'
  if (path.startsWith('/hub')) return 'hub'
  if (path.startsWith('/courses/')) return 'course'
  if (path.startsWith('/courses')) return 'courses'
  if (path.startsWith('/cbt')) return 'cbt'
  if (path.startsWith('/tools') || path.startsWith('/library')) return 'tools'
  if (path.startsWith('/admin')) return 'rep'
  return 'landing'
}
