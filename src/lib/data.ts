export type Course = {
  code: string;
  title: string;
  level: "100L" | "200L" | "300L" | "400L" | "500L";
  semester: "1st" | "2nd";
  school: string;
  units: number;
  materials: number;
  pqs: number;
  hasCbt: boolean;
};

export const COURSES: Course[] = [
  { code: "MTH101", title: "General Mathematics I", level: "100L", semester: "1st", school: "SPS", units: 3, materials: 12, pqs: 8, hasCbt: true },
  { code: "PHY101", title: "General Physics I", level: "100L", semester: "1st", school: "SPS", units: 3, materials: 10, pqs: 6, hasCbt: true },
  { code: "CHM101", title: "General Chemistry I", level: "100L", semester: "1st", school: "SPS", units: 3, materials: 9, pqs: 5, hasCbt: true },
  { code: "BIO101", title: "General Biology I", level: "100L", semester: "1st", school: "SLS", units: 3, materials: 8, pqs: 4, hasCbt: true },
  { code: "GST111", title: "Communication in English I", level: "100L", semester: "1st", school: "General", units: 2, materials: 6, pqs: 7, hasCbt: true },
  { code: "CSC201", title: "Computer Programming I", level: "200L", semester: "1st", school: "SICT", units: 3, materials: 14, pqs: 6, hasCbt: true },
  { code: "MTH201", title: "Mathematical Methods I", level: "200L", semester: "1st", school: "SPS", units: 3, materials: 11, pqs: 9, hasCbt: true },
  { code: "STA201", title: "Probability & Statistics II", level: "200L", semester: "1st", school: "SPS", units: 2, materials: 7, pqs: 5, hasCbt: true },
  { code: "CSC203", title: "Discrete Structures", level: "200L", semester: "2nd", school: "SICT", units: 2, materials: 8, pqs: 4, hasCbt: false },
  { code: "PHY201", title: "Electricity & Magnetism", level: "200L", semester: "1st", school: "SPS", units: 3, materials: 9, pqs: 5, hasCbt: true },
  { code: "CPT211", title: "Object-Oriented Programming", level: "200L", semester: "1st", school: "SICT", units: 3, materials: 10, pqs: 3, hasCbt: false },
  { code: "MAT301", title: "Abstract Algebra", level: "300L", semester: "1st", school: "SPS", units: 3, materials: 6, pqs: 4, hasCbt: false },
];

export const LEVELS = ["100L", "200L", "300L", "400L", "500L"] as const;
export const SEMESTERS = ["1st", "2nd"] as const;

export function getCourse(code: string) {
  return COURSES.find((c) => c.code.toLowerCase() === code.toLowerCase());
}

export function getCoursesFor(level: string, semester: string, school?: string) {
  let picks = COURSES.filter((c) => c.level === level && c.semester === semester);
  if (school) {
    const same = picks.filter((c) => c.school === school);
    if (same.length >= 2) picks = same;
  }
  return picks;
}
