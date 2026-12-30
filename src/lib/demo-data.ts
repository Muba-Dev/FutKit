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
  {"id": "cos101-b1-01", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "COS 101 Possible Exam Questions Which of the following best describes a computer?", "options": ["A mechanical device used for calculations", "An electronic device that processes data into information", "A machine that only stores information", "A tool used only for gaming"], "answer": 1, "explain": "Correct answer: An electronic device that processes data into information. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-02", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Who is regarded as the \"Father of Computing\"?", "options": ["Alan Turing", "John Von Neumann", "Charles Babbage", "Hermann Hollerith"], "answer": 2, "explain": "Correct answer: Charles Babbage. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-03", "courseCode": "COS101", "topic": "History & Generations", "prompt": "What was the main technological innovation of first-generation computers?", "options": ["Transistors", "Vacuum tubes", "Microprocessors", "Integrated Circuits"], "answer": 1, "explain": "Correct answer: Vacuum tubes. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-04", "courseCode": "COS101", "topic": "History & Generations", "prompt": "Which generation of computers introduced the use of transistors?", "options": ["First generation", "Second generation", "Third generation", "Fourth generation"], "answer": 1, "explain": "Correct answer: Second generation. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-05", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": "What is the primary function of an input device?", "options": ["To display information", "To store data", "To enter data into the computer", "To process data"], "answer": 2, "explain": "Correct answer: To enter data into the computer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-06", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which of the following is NOT a characteristic of a computer?", "options": ["Speed", "Accuracy", "Fatigue", "Versatility"], "answer": 2, "explain": "Correct answer: Fatigue. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-07", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which of the following devices was used for early calculations before modern computers?", "options": ["Abacus", "Punch cards", "Microprocessor", "ENIAC"], "answer": 0, "explain": "Correct answer: Abacus. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-08", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Who developed the punched card system for data processing?", "options": ["Alan Turing", "Blaise Pascal", "Hermann Hollerith", "John Napier"], "answer": 2, "explain": "Correct answer: Hermann Hollerith. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-09", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which classification of computers is based on processing power?", "options": ["Digital, Analog, Hybrid", "General Purpose, Special Purpose", "Mainframe, Minicomputer, Microcomputer", "First Generation, Second Generation"], "answer": 2, "explain": "Correct answer: Mainframe, Minicomputer, Microcomputer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-10", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which of these is an example of a microcomputer?", "options": ["IBM 3033", "PDP-11", "Personal Computer (PC)", "UNIVAC"], "answer": 2, "explain": "Correct answer: Personal Computer (PC). Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-11", "courseCode": "COS101", "topic": "History & Generations", "prompt": "What was the key feature of third-generation computers?", "options": ["Use of vacuum tubes", "Use of transistors", "Use of integrated circuits", "Use of artificial intelligence"], "answer": 2, "explain": "Correct answer: Use of integrated circuits. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-12", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which of the following is an example of a general-purpose computer?", "options": ["Scientific calculator", "Digital thermometer", "Desktop computer", "Speedometer"], "answer": 2, "explain": "Correct answer: Desktop computer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-13", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which computer classification is based on data representation?", "options": ["Digital, Analog, Hybrid", "First Generation, Second Generation", "Minicomputer, Mainframe, Microcomputer", "Personal Computer, Laptop, Tablet"], "answer": 0, "explain": "Correct answer: Digital, Analog, Hybrid. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-14", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which characteristic of a computer allows it to perform tasks without getting tired?", "options": ["Speed", "Accuracy", "Diligence", "Versatility"], "answer": 2, "explain": "Correct answer: Diligence. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-15", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Who introduced Boolean Algebra, which is fundamental to computer logic?", "options": ["Charles Babbage", "Alan Turing", "George Boole", "Howard Aiken"], "answer": 2, "explain": "Correct answer: George Boole. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-16", "courseCode": "COS101", "topic": "History & Generations", "prompt": "What is a defining characteristic of the fifth generation of computers?", "options": ["Use of vacuum tubes", "Introduction of high-level programming languages", "Artificial intelligence and advanced software", "Use of transistors"], "answer": 2, "explain": "Correct answer: Artificial intelligence and advanced software. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-17", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which of these is an example of an analog computer?", "options": ["Laptop", "Speedometer", "Personal computer", "Calculator"], "answer": 1, "explain": "Correct answer: Speedometer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-18", "courseCode": "COS101", "topic": "History & Generations", "prompt": "What was the main innovation of fourth-generation computers?", "options": ["Vacuum tubes", "Integrated Circuits", "Microprocessors", "Magnetic Drums"], "answer": 2, "explain": "Correct answer: Microprocessors. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-19", "courseCode": "COS101", "topic": "Computer Basics", "prompt": "Which component of the computer is responsible for processing data?", "options": ["Keyboard", "CPU", "Monitor", "Printer"], "answer": 1, "explain": "Correct answer: CPU. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-20", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": "Salati Salis Luqman (VOICE) What type of computer is designed for specific tasks and cannot be reprogrammed?", "options": ["Hybrid Computer", "Special-Purpose Computer", "Digital Computer", "General-Purpose Computer Answer: Special-Purpose computer Salati Salis Luqman(VOICE) Which of the following is a physical component of a computer?"], "answer": 2, "explain": "Correct answer: Digital Computer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-21", "courseCode": "COS101", "topic": "Computer Basics", "prompt": ". Hard drive Which component is considered the \"brain\" of the computer?", "options": ["Monitor", "RAM", "CPU", "Hard drive"], "answer": 2, "explain": "Correct answer: CPU. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-22", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". CPU What does GIGO stand for in computing?", "options": ["General Input General Output", "Garbage In, Garbage Out", "Graphics Integration General Output", "General Information Generated Output"], "answer": 1, "explain": "Correct answer: Garbage In, Garbage Out. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-23", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Garbage In, Garbage Out What is the function of an input device?", "options": ["Displays processed data to users", "Sends data into the CPU for processing", "Stores data permanently", "Controls the computer's hardware components"], "answer": 1, "explain": "Correct answer: Sends data into the CPU for processing. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-24", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Sends data into the CPU for processing What does RAM stand for?", "options": ["Read Access Memory", "Random Access Memory", "Read-Only Memory", "Real Application Module"], "answer": 1, "explain": "Correct answer: Random Access Memory. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-25", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Random Access Memory Which type of memory is volatile?", "options": ["ROM", "RAM", "Hard drive", "Flash memory"], "answer": 1, "explain": "Correct answer: RAM. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-26", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". RAM Which of the following memory types retains data even when the power is turned off?", "options": ["RAM", "Registers", "ROM", "Cache memory"], "answer": 2, "explain": "Correct answer: ROM. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-27", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". ROM What is the main purpose of secondary storage?", "options": ["To store data permanently", "To process arithmetic operations", "To execute software programs", "To control the system's hardware"], "answer": 0, "explain": "Correct answer: To store data permanently. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-28", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". To store data permanently What type of memory is used to store frequently accessed data for quick retrieval?", "options": ["RAM", "ROM", "Cache memory", "Optical disk"], "answer": 2, "explain": "Correct answer: Cache memory. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-29", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Cache memory Which storage device can be used to back up large volumes of data?", "options": ["RAM", "Optical disk", "Tape unit", "ALU"], "answer": 2, "explain": "Correct answer: Tape unit. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-30", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Tape unit Which of the following is an example of an input device?", "options": ["Monitor", "Printer", "Keyboard", "Speaker"], "answer": 2, "explain": "Correct answer: Keyboard. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-31", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Keyboard Which of the following is an example of an output device?", "options": ["Keyboard", "Scanner", "Printer", "Joystick"], "answer": 2, "explain": "Correct answer: Printer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-32", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Printer Which of the following is an example of an input AND output device?", "options": ["Keyboard", "Monitor", "Touchscreen", "Printer"], "answer": 2, "explain": "Correct answer: Touchscreen. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-33", "courseCode": "COS101", "topic": "Computer Basics", "prompt": ". Touchscreen Which of the following devices is used for reading barcodes?", "options": ["Trackball", "Joystick", "Barcode reader", "Light pen"], "answer": 2, "explain": "Correct answer: Barcode reader. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-34", "courseCode": "COS101", "topic": "Computer Basics", "prompt": ". Barcode reader Which device is used to control the movement of a pointer or cursor on the screen?", "options": ["Keyboard", "Mouse", "Printer", "Scanner"], "answer": 1, "explain": "Correct answer: Mouse. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-35", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Mouse Which of the following devices is used for playing computer games?", "options": ["Webcam", "Joystick", "Printer", "Scanner"], "answer": 1, "explain": "Correct answer: Joystick. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-36", "courseCode": "COS101", "topic": "Software", "prompt": ". Joystick Which of the following is NOT a function of the operating system?", "options": ["Managing hardware resources", "Running application software", "Controlling the power supply", "Handling input and output devices"], "answer": 2, "explain": "Correct answer: Controlling the power supply. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-37", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Controlling the power supply Which type of software is responsible for managing hardware and software resources?", "options": ["Application software", "System software", "Utility software", "Firmware"], "answer": 1, "explain": "Correct answer: System software. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-38", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". System software Which of the following is NOT an example of a storage device?", "options": ["Hard disk", "Monitor", "Optical disk", "Flash drive"], "answer": 1, "explain": "Correct answer: Monitor. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-39", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Monitor What is the main function of the system unit?", "options": ["Displaying output", "Storing data permanently", "Processing data and connecting peripherals", "Converting data into machine language"], "answer": 2, "explain": "Correct answer: Processing data and connecting peripherals. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "cos101-b1-40", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Processing data and connecting peripherals Which type of printer uses a daisy wheel mechanism?", "options": ["Inkjet printer", "Laser printer", "Dot matrix printer", "Daisywheel printer"], "answer": 3, "explain": "Correct answer: Daisywheel printer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."}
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
