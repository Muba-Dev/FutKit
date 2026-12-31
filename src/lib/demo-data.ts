export type Screen = 'landing' | 'hub' | 'courses' | 'course' | 'cbt' | 'tools' | 'rep'
export type Profile = { school: string; department: string; level: string; semester: string }
export type Course = { id?: string; code: string; title: string; units: number; level: string; semester: string; school: string; cbt: boolean }
export type Note = { id: string; courseCode?: string; topic?: string; title: string; week: string; body: string }
export type Question = { id?: string; courseCode?: string; topic: string; prompt: string; options: string[]; answer: number; explain: string }
export type MistakeBankEntry = { question: Question; streak: number }
export type CbtRun = { items: number[]; idx: number; answers: Record<number, number>; flags: number[]; mode: string; showFeedback?: boolean; deadline: number; stage: 'active' | 'results'; seed?: string; courseCode?: string; questionIds?: string[] }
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
  {"id": "cos101-b1-40", "courseCode": "COS101", "topic": "Computer Hardware", "prompt": ". Processing data and connecting peripherals Which type of printer uses a daisy wheel mechanism?", "options": ["Inkjet printer", "Laser printer", "Dot matrix printer", "Daisywheel printer"], "answer": 3, "explain": "Correct answer: Daisywheel printer. Source: COS 101 Possible Exam Questions (100L practice bank). Draft status: pending admin verification before publishing as official."},
  {"id": "mth101-draft-01", "courseCode": "MTH101", "topic": "Number Systems", "prompt": "Which of the following is a rational number?", "options": ["√2", "π", "3/4", "√3"], "answer": 2, "explain": "3/4 can be expressed as a ratio of two integers, so it is rational. Draft for admin review (MAT 101 material)."},
  {"id": "mth101-draft-02", "courseCode": "MTH101", "topic": "Number Systems", "prompt": "The set of natural numbers is usually denoted by:", "options": ["Z", "Q", "N", "R"], "answer": 2, "explain": "N denotes natural numbers. Draft for admin review."},
  {"id": "mth101-draft-03", "courseCode": "MTH101", "topic": "Number Systems", "prompt": "Which statement is true about integers?", "options": ["Every integer is a natural number", "Every natural number is an integer", "Integers include only positive numbers", "Integers cannot be negative"], "answer": 1, "explain": "Natural numbers are contained within integers. Draft for admin review."},
  {"id": "mth101-draft-04", "courseCode": "MTH101", "topic": "Sets", "prompt": "If A = {1,2,3} and B = {3,4,5}, then A ∩ B is:", "options": ["{1,2,3,4,5}", "{3}", "{1,2}", "{4,5}"], "answer": 1, "explain": "Intersection contains elements common to both sets: {3}. Draft for admin review."},
  {"id": "mth101-draft-05", "courseCode": "MTH101", "topic": "Sets", "prompt": "If A = {1,2} and B = {2,3}, then A ∪ B is:", "options": ["{2}", "{1,2,3}", "{1,3}", "{}"], "answer": 1, "explain": "Union contains all elements from either set: {1,2,3}. Draft for admin review."},
  {"id": "mth101-draft-06", "courseCode": "MTH101", "topic": "Sets", "prompt": "The empty set is a subset of:", "options": ["Only itself", "Only finite sets", "Every set", "No set"], "answer": 2, "explain": "The empty set is a subset of every set. Draft for admin review."},
  {"id": "mth101-draft-07", "courseCode": "MTH101", "topic": "Sets", "prompt": "If U={1,2,3,4,5} and A={2,4}, then A' (complement of A) is:", "options": ["{2,4}", "{1,3,5}", "{1,2,3,4,5}", "{}"], "answer": 1, "explain": "Complement contains elements in U not in A: {1,3,5}. Draft for admin review."},
  {"id": "mth101-draft-08", "courseCode": "MTH101", "topic": "Algebra", "prompt": "Simplify: (x^2 - 9)/(x - 3), x ≠ 3.", "options": ["x - 3", "x + 3", "x^2 + 3", "3x"], "answer": 1, "explain": "x^2-9=(x-3)(x+3), so expression simplifies to x+3. Draft for admin review."},
  {"id": "mth101-draft-09", "courseCode": "MTH101", "topic": "Algebra", "prompt": "Solve for x: 2x + 5 = 13.", "options": ["3", "4", "5", "6"], "answer": 1, "explain": "2x=8, therefore x=4. Draft for admin review."},
  {"id": "mth101-draft-10", "courseCode": "MTH101", "topic": "Algebra", "prompt": "The value of (a+b)^2 is:", "options": ["a^2+b^2", "a^2+2ab+b^2", "a^2-2ab+b^2", "2a+2b"], "answer": 1, "explain": "(a+b)^2 expands to a^2+2ab+b^2. Draft for admin review."},
  {"id": "mth101-draft-11", "courseCode": "MTH101", "topic": "Algebra", "prompt": "Factorize: x^2 - 5x + 6.", "options": ["(x-2)(x-3)", "(x-1)(x-6)", "(x+2)(x+3)", "(x-5)(x-1)"], "answer": 0, "explain": "The factors of 6 that sum to -5 are -2 and -3. Draft for admin review."},
  {"id": "mth101-draft-12", "courseCode": "MTH101", "topic": "Indices", "prompt": "Simplify: a^3 × a^2.", "options": ["a^5", "a^6", "a^1", "2a^5"], "answer": 0, "explain": "When multiplying same bases, add powers: 3+2=5. Draft for admin review."},
  {"id": "mth101-draft-13", "courseCode": "MTH101", "topic": "Indices", "prompt": "Simplify: (x^4)/(x^2), x ≠ 0.", "options": ["x^8", "x^2", "x^6", "2x"], "answer": 1, "explain": "Subtract powers: 4-2=2. Draft for admin review."},
  {"id": "mth101-draft-14", "courseCode": "MTH101", "topic": "Indices", "prompt": "Any non-zero number raised to power 0 equals:", "options": ["0", "1", "The number itself", "Undefined"], "answer": 1, "explain": "a^0 = 1 for a ≠ 0. Draft for admin review."},
  {"id": "mth101-draft-15", "courseCode": "MTH101", "topic": "Surds", "prompt": "Simplify: √50.", "options": ["5√2", "2√5", "25√2", "10√5"], "answer": 0, "explain": "√50=√(25×2)=5√2. Draft for admin review."},
  {"id": "mth101-draft-16", "courseCode": "MTH101", "topic": "Surds", "prompt": "Rationalize the denominator of 1/√2.", "options": ["√2/2", "2/√2", "1/2", "√2"], "answer": 0, "explain": "Multiply numerator and denominator by √2 to get √2/2. Draft for admin review."},
  {"id": "mth101-draft-17", "courseCode": "MTH101", "topic": "Logarithms", "prompt": "log10(100) equals:", "options": ["1", "2", "10", "100"], "answer": 1, "explain": "10^2 = 100, so log10(100)=2. Draft for admin review."},
  {"id": "mth101-draft-18", "courseCode": "MTH101", "topic": "Logarithms", "prompt": "Which is the logarithm law for products?", "options": ["log(ab)=log a + log b", "log(ab)=log a × log b", "log(ab)=log a - log b", "log(ab)=log(a+b)"], "answer": 0, "explain": "Product rule: log(ab)=log a + log b. Draft for admin review."},
  {"id": "mth101-draft-19", "courseCode": "MTH101", "topic": "Logarithms", "prompt": "If log_a(x)=2, then x equals:", "options": ["2a", "a+2", "a^2", "2^a"], "answer": 2, "explain": "By definition of logarithm, x=a^2. Draft for admin review."},
  {"id": "mth101-draft-20", "courseCode": "MTH101", "topic": "Equations", "prompt": "Solve: x^2 = 16.", "options": ["4 only", "-4 only", "4 and -4", "8 and -8"], "answer": 2, "explain": "Both 4 and -4 satisfy x^2=16. Draft for admin review."},
  {"id": "mth101-draft-21", "courseCode": "MTH101", "topic": "Quadratic Equations", "prompt": "The quadratic formula is:", "options": ["x = (-b ± √(b^2-4ac))/(2a)", "x = (b ± √(b^2-4ac))/a", "x = (-b ± √(b^2+4ac))/(2a)", "x = (-a ± √(b^2-4ac))/(2b)"], "answer": 0, "explain": "Standard quadratic formula solves ax^2+bx+c=0. Draft for admin review."},
  {"id": "mth101-draft-22", "courseCode": "MTH101", "topic": "Quadratic Equations", "prompt": "For x^2 - 5x + 6 = 0, the roots are:", "options": ["2 and 3", "-2 and -3", "1 and 6", "-1 and -6"], "answer": 0, "explain": "Factors (x-2)(x-3)=0 give x=2 or x=3. Draft for admin review."},
  {"id": "mth101-draft-23", "courseCode": "MTH101", "topic": "Quadratic Equations", "prompt": "The discriminant of ax^2+bx+c=0 is:", "options": ["b^2+4ac", "b^2-4ac", "4ac-b^2", "a^2-4bc"], "answer": 1, "explain": "Discriminant D=b^2-4ac determines nature of roots. Draft for admin review."},
  {"id": "mth101-draft-24", "courseCode": "MTH101", "topic": "Quadratic Equations", "prompt": "If the discriminant is zero, the quadratic equation has:", "options": ["No real roots", "Two distinct real roots", "Two equal real roots", "Three roots"], "answer": 2, "explain": "D=0 means repeated/equal real roots. Draft for admin review."},
  {"id": "mth101-draft-25", "courseCode": "MTH101", "topic": "Functions", "prompt": "A function maps each element of the domain to:", "options": ["Two images", "Exactly one image", "No image", "At least two images"], "answer": 1, "explain": "By definition, each input has exactly one output. Draft for admin review."},
  {"id": "mth101-draft-26", "courseCode": "MTH101", "topic": "Functions", "prompt": "If f(x)=2x+1, then f(3) is:", "options": ["5", "6", "7", "8"], "answer": 2, "explain": "f(3)=2(3)+1=7. Draft for admin review."},
  {"id": "mth101-draft-27", "courseCode": "MTH101", "topic": "Functions", "prompt": "The domain of f(x)=1/(x-2) excludes:", "options": ["0", "1", "2", "-2"], "answer": 2, "explain": "x=2 makes denominator zero, so it is excluded. Draft for admin review."},
  {"id": "mth101-draft-28", "courseCode": "MTH101", "topic": "Number Theory", "prompt": "A prime number has exactly:", "options": ["One factor", "Two distinct positive factors", "Three factors", "No factors"], "answer": 1, "explain": "A prime has factors 1 and itself only. Draft for admin review."},
  {"id": "mth101-draft-29", "courseCode": "MTH101", "topic": "Number Theory", "prompt": "Which of these is a prime number?", "options": ["9", "15", "17", "21"], "answer": 2, "explain": "17 is divisible only by 1 and 17. Draft for admin review."},
  {"id": "mth101-draft-30", "courseCode": "MTH101", "topic": "Number Theory", "prompt": "The LCM of 4 and 6 is:", "options": ["2", "10", "12", "24"], "answer": 2, "explain": "Multiples: 4,8,12... and 6,12... so LCM is 12. Draft for admin review."},
  {"id": "mth101-draft-31", "courseCode": "MTH101", "topic": "Number Theory", "prompt": "The HCF (GCD) of 12 and 18 is:", "options": ["2", "3", "6", "12"], "answer": 2, "explain": "Common factors include 1,2,3,6; highest is 6. Draft for admin review."},
  {"id": "mth101-draft-32", "courseCode": "MTH101", "topic": "Complex Numbers", "prompt": "The value of i^2 is:", "options": ["1", "-1", "i", "-i"], "answer": 1, "explain": "By definition i=sqrt(-1), so i^2=-1. Draft for admin review."},
  {"id": "mth101-draft-33", "courseCode": "MTH101", "topic": "Complex Numbers", "prompt": "The conjugate of 3 + 2i is:", "options": ["3 + 2i", "-3 + 2i", "3 - 2i", "-3 - 2i"], "answer": 2, "explain": "Conjugate changes sign of imaginary part: 3-2i. Draft for admin review."},
  {"id": "mth101-draft-34", "courseCode": "MTH101", "topic": "Matrices", "prompt": "A matrix with the same number of rows and columns is called:", "options": ["Row matrix", "Column matrix", "Square matrix", "Zero matrix"], "answer": 2, "explain": "Square matrices have equal rows and columns. Draft for admin review."},
  {"id": "mth101-draft-35", "courseCode": "MTH101", "topic": "Matrices", "prompt": "The identity matrix of order 2 is:", "options": ["[[1,0],[0,1]]", "[[0,1],[1,0]]", "[[1,1],[1,1]]", "[[0,0],[0,0]]"], "answer": 0, "explain": "Identity matrix has 1s on diagonal and 0s elsewhere. Draft for admin review."},
  {"id": "mth101-draft-36", "courseCode": "MTH101", "topic": "Matrices", "prompt": "Matrix addition is possible when matrices have:", "options": ["Same determinant", "Same order", "Different orders", "Only square form"], "answer": 1, "explain": "Matrices must have same dimensions/order to be added. Draft for admin review."},
  {"id": "mth101-draft-37", "courseCode": "MTH101", "topic": "Inequalities", "prompt": "Solve: x - 3 > 2.", "options": ["x > 5", "x < 5", "x > -1", "x < -1"], "answer": 0, "explain": "Add 3 to both sides: x > 5. Draft for admin review."},
  {"id": "mth101-draft-38", "courseCode": "MTH101", "topic": "Inequalities", "prompt": "Which interval represents x ≤ 4?", "options": ["(4, ∞)", "(-∞, 4]", "[4, ∞)", "(-∞, 4)"], "answer": 1, "explain": "x is less than or equal to 4. Draft for admin review."},
  {"id": "mth101-draft-39", "courseCode": "MTH101", "topic": "Sequences", "prompt": "The next term in 2, 4, 6, 8, ... is:", "options": ["9", "10", "12", "14"], "answer": 1, "explain": "Arithmetic sequence with common difference 2; next is 10. Draft for admin review."},
  {"id": "mth101-draft-40", "courseCode": "MTH101", "topic": "Binomial Theorem", "prompt": "The coefficient of the middle term in (a+b)^2 is:", "options": ["1", "2", "3", "4"], "answer": 1, "explain": "(a+b)^2=a^2+2ab+b^2, middle coefficient is 2. Draft for admin review."},
  {"id": "gst111-draft-01", "courseCode": "GST111", "topic": "Grammar", "prompt": "Choose the correct option: Neither the students nor the lecturer ___ late.", "options": ["were", "was", "are", "be"], "answer": 1, "explain": "Verb agrees with the nearer subject (lecturer). Draft for admin review."},
  {"id": "gst111-draft-02", "courseCode": "GST111", "topic": "Grammar", "prompt": "Choose the correct sentence.", "options": ["She do not like noise.", "She does not like noise.", "She did not likes noise.", "She not like noise."], "answer": 1, "explain": "Correct auxiliary and verb form. Draft for admin review."},
  {"id": "gst111-draft-03", "courseCode": "GST111", "topic": "Grammar", "prompt": "The plural of criterion is:", "options": ["criterions", "criterias", "criteria", "criterion"], "answer": 2, "explain": "Criteria is the plural form. Draft for admin review."},
  {"id": "gst111-draft-04", "courseCode": "GST111", "topic": "Grammar", "prompt": "Identify the noun: Honesty builds trust.", "options": ["builds", "trust", "Honesty", "quickly"], "answer": 2, "explain": "Honesty is a noun/subject. Draft for admin review."},
  {"id": "gst111-draft-05", "courseCode": "GST111", "topic": "Grammar", "prompt": "Choose the correct option: He has ___ the assignment.", "options": ["do", "did", "done", "doing"], "answer": 2, "explain": "Present perfect uses past participle. Draft for admin review."},
  {"id": "gst111-draft-06", "courseCode": "GST111", "topic": "Grammar", "prompt": "Which option is a pronoun?", "options": ["Lagos", "She", "Quickly", "Beauty"], "answer": 1, "explain": "She is a pronoun. Draft for admin review."},
  {"id": "gst111-draft-07", "courseCode": "GST111", "topic": "Grammar", "prompt": "Choose the correct option: The book ___ on the table.", "options": ["are", "were", "is", "have"], "answer": 2, "explain": "Singular subject takes is. Draft for admin review."},
  {"id": "gst111-draft-08", "courseCode": "GST111", "topic": "Punctuation", "prompt": "Which sentence is correctly punctuated?", "options": ["where are you", "Where are you?", "Where are you.", "where are you?"], "answer": 1, "explain": "A question needs capital letter and question mark. Draft for admin review."},
  {"id": "gst111-draft-09", "courseCode": "GST111", "topic": "Punctuation", "prompt": "Which mark ends a declarative sentence?", "options": ["Question mark", "Exclamation mark", "Full stop", "Comma"], "answer": 2, "explain": "A declarative sentence ends with a full stop. Draft for admin review."},
  {"id": "gst111-draft-10", "courseCode": "GST111", "topic": "Vocabulary", "prompt": "A synonym for begin is:", "options": ["end", "start", "stop", "close"], "answer": 1, "explain": "Start means begin. Draft for admin review."},
  {"id": "gst111-draft-11", "courseCode": "GST111", "topic": "Vocabulary", "prompt": "An antonym for ancient is:", "options": ["old", "modern", "historic", "former"], "answer": 1, "explain": "Modern is opposite in context. Draft for admin review."},
  {"id": "gst111-draft-12", "courseCode": "GST111", "topic": "Vocabulary", "prompt": "Choose the word nearest in meaning to assist.", "options": ["ignore", "help", "delay", "refuse"], "answer": 1, "explain": "Assist means help. Draft for admin review."},
  {"id": "gst111-draft-13", "courseCode": "GST111", "topic": "Reading Skills", "prompt": "Skimming is mainly used to:", "options": ["find a specific date", "get the general idea", "memorize every word", "check punctuation"], "answer": 1, "explain": "Skimming gives the general idea. Draft for admin review."},
  {"id": "gst111-draft-14", "courseCode": "GST111", "topic": "Reading Skills", "prompt": "Scanning is best used to:", "options": ["enjoy a novel", "find specific information quickly", "rewrite a passage", "summarize every paragraph"], "answer": 1, "explain": "Scanning locates specific facts. Draft for admin review."},
  {"id": "gst111-draft-15", "courseCode": "GST111", "topic": "Reading Skills", "prompt": "The main idea of a paragraph is the:", "options": ["longest sentence", "central point", "first word", "final punctuation"], "answer": 1, "explain": "Main idea is the central point. Draft for admin review."},
  {"id": "gst111-draft-16", "courseCode": "GST111", "topic": "Comprehension", "prompt": "A good summary should be:", "options": ["longer than passage", "clear and concise", "full of new ideas", "copied word for word"], "answer": 1, "explain": "A summary is brief and captures key points. Draft for admin review."},
  {"id": "gst111-draft-17", "courseCode": "GST111", "topic": "Writing", "prompt": "Most appropriate opening for a formal letter:", "options": ["Hey there!", "Dear Sir/Madam,", "What is up?", "Yo Dean,"], "answer": 1, "explain": "Formal salutation is required. Draft for admin review."},
  {"id": "gst111-draft-18", "courseCode": "GST111", "topic": "Writing", "prompt": "Best closing for a formal letter:", "options": ["Yours sincerely,", "Bye bye,", "See you,", "Best vibes,"], "answer": 0, "explain": "Yours sincerely is formal. Draft for admin review."},
  {"id": "gst111-draft-19", "courseCode": "GST111", "topic": "Writing", "prompt": "A paragraph should mainly contain:", "options": ["unrelated ideas", "one main idea and support", "only questions", "only quotations"], "answer": 1, "explain": "A paragraph develops one main idea. Draft for admin review."},
  {"id": "gst111-draft-20", "courseCode": "GST111", "topic": "Writing", "prompt": "An outline before writing helps to:", "options": ["confuse the reader", "organize ideas", "replace final draft", "add errors"], "answer": 1, "explain": "Outlines organize ideas. Draft for admin review."},
  {"id": "gst111-draft-21", "courseCode": "GST111", "topic": "Essay", "prompt": "An introductory paragraph should:", "options": ["present topic and thesis", "give only references", "end the essay", "list conclusions"], "answer": 0, "explain": "Introduction presents topic/thesis. Draft for admin review."},
  {"id": "gst111-draft-22", "courseCode": "GST111", "topic": "Essay", "prompt": "The conclusion of an essay should:", "options": ["introduce new topic", "summarize key points", "ignore thesis", "be a title"], "answer": 1, "explain": "Conclusion summarizes and closes. Draft for admin review."},
  {"id": "gst111-draft-23", "courseCode": "GST111", "topic": "Essay", "prompt": "A narrative essay mainly:", "options": ["tells a story", "lists lab results", "defines a law only", "compares prices"], "answer": 0, "explain": "Narrative essays tell stories. Draft for admin review."},
  {"id": "gst111-draft-24", "courseCode": "GST111", "topic": "Essay", "prompt": "An argumentative essay aims to:", "options": ["persuade with evidence", "tell a fairy tale", "list names", "describe a place only"], "answer": 0, "explain": "Argumentative essays persuade. Draft for admin review."},
  {"id": "gst111-draft-25", "courseCode": "GST111", "topic": "Communication", "prompt": "Communication is complete when:", "options": ["sender speaks", "message is sent", "receiver understands", "channel is expensive"], "answer": 2, "explain": "Understanding completes communication. Draft for admin review."},
  {"id": "gst111-draft-26", "courseCode": "GST111", "topic": "Communication", "prompt": "A barrier to effective communication is:", "options": ["Active listening", "Noise", "Clear language", "Feedback"], "answer": 1, "explain": "Noise interferes with message. Draft for admin review."},
  {"id": "gst111-draft-27", "courseCode": "GST111", "topic": "Communication", "prompt": "Feedback in communication is:", "options": ["sender name", "receiver response", "a writing tool", "a type of noise"], "answer": 1, "explain": "Feedback is receiver response. Draft for admin review."},
  {"id": "gst111-draft-28", "courseCode": "GST111", "topic": "Listening", "prompt": "Active listening involves:", "options": ["interrupting", "paying attention and understanding", "ignoring speaker", "sleeping"], "answer": 1, "explain": "Active listening requires attention. Draft for admin review."},
  {"id": "gst111-draft-29", "courseCode": "GST111", "topic": "Speaking", "prompt": "In formal oral presentation, a speaker should:", "options": ["use slang", "be clear and organized", "avoid eye contact always", "speak without preparation"], "answer": 1, "explain": "Clarity and organization matter. Draft for admin review."},
  {"id": "gst111-draft-30", "courseCode": "GST111", "topic": "Study Skills", "prompt": "Note-making is useful because it:", "options": ["makes reading longer", "helps retain key points", "replaces understanding", "avoids lectures"], "answer": 1, "explain": "Notes aid retention. Draft for admin review."},
  {"id": "gst111-draft-31", "courseCode": "GST111", "topic": "Study Skills", "prompt": "A dictionary is primarily used to:", "options": ["solve equations", "find word meanings", "draw maps", "write music"], "answer": 1, "explain": "Dictionary gives meanings/usage. Draft for admin review."},
  {"id": "gst111-draft-32", "courseCode": "GST111", "topic": "Library Skills", "prompt": "A library catalogue helps users to:", "options": ["borrow money", "locate materials", "print certificates", "cook food"], "answer": 1, "explain": "Catalogues locate materials. Draft for admin review."},
  {"id": "gst111-draft-33", "courseCode": "GST111", "topic": "Sentence", "prompt": "A complete sentence must have:", "options": ["subject and predicate", "only a verb", "only a noun", "many commas"], "answer": 0, "explain": "Sentence needs subject and predicate. Draft for admin review."},
  {"id": "gst111-draft-34", "courseCode": "GST111", "topic": "Sentence", "prompt": "Identify sentence type: Close the door.", "options": ["Declarative", "Interrogative", "Imperative", "Exclamatory"], "answer": 2, "explain": "It is a command. Draft for admin review."},
  {"id": "gst111-draft-35", "courseCode": "GST111", "topic": "Parts of Speech", "prompt": "Adjective in: The tall student arrived.", "options": ["student", "arrived", "tall", "The"], "answer": 2, "explain": "Tall describes student. Draft for admin review."},
  {"id": "gst111-draft-36", "courseCode": "GST111", "topic": "Parts of Speech", "prompt": "Adverb in: She spoke softly.", "options": ["She", "spoke", "softly", "None"], "answer": 2, "explain": "Softly describes manner. Draft for admin review."},
  {"id": "gst111-draft-37", "courseCode": "GST111", "topic": "Tenses", "prompt": "Choose correct past tense: He ___ to class yesterday.", "options": ["go", "goes", "went", "going"], "answer": 2, "explain": "Went is past tense. Draft for admin review."},
  {"id": "gst111-draft-38", "courseCode": "GST111", "topic": "Tenses", "prompt": "Choose correct option: They ___ studying now.", "options": ["is", "are", "was", "be"], "answer": 1, "explain": "Plural present continuous uses are. Draft for admin review."},
  {"id": "gst111-draft-39", "courseCode": "GST111", "topic": "Common Errors", "prompt": "Which sentence uses the comparative form of 'senior' correctly?", "options": ["I am senior than you.", "I am more senior than you.", "I am most senior than you.", "I am seniorer than you."], "answer": 1, "explain": "Correct comparative form. Draft for admin review."},
  {"id": "gst111-draft-40", "courseCode": "GST111", "topic": "Common Errors", "prompt": "Which sentence avoids redundancy?", "options": ["He returned back yesterday.", "He returned yesterday.", "He returned back again yesterday.", "He has return yesterday."], "answer": 1, "explain": "Returned back is redundant. Draft for admin review."}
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
  if (!run || !Array.isArray(run.items) || !run.items.length ||
    !run.answers || !Array.isArray(run.flags) || !Number.isInteger(run.idx) || run.idx < 0 ||
    !['Practice mode', 'Exam mode'].includes(run.mode) || !Number.isFinite(run.deadline) || !['active', 'results'].includes(run.stage)) return { run: null, attempts }
  const hasLocalItems = run.items.every(i => Number.isInteger(i) && questions[i])
  const hasIds = Array.isArray(run.questionIds) && run.questionIds.length === run.items.length
  if (!hasLocalItems && !hasIds) return { run: null, attempts }
  if (run.idx >= run.items.length) return { run: null, attempts }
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
