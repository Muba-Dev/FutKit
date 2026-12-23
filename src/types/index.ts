export type Role = 'student' | 'rep' | 'admin';
export type Level = '100L' | '200L' | '300L' | '400L' | '500L';
export type Semester = '1st' | '2nd';

export interface School { id: string; code: string; name: string; }
export interface Department { id: string; schoolId: string; name: string; }

export interface Course {
  id: string;
  code: string;
  title: string;
  units: number;
  level: Level;
  semester: Semester;
  school: string;
  departmentIds?: string[];
  hasCbt?: boolean;
}

export type MaterialType = 'note' | 'past_question' | 'revision';

export interface Material {
  id: string;
  courseId: string;
  courseCode: string;
  type: MaterialType;
  title: string;
  session: string;
  semester: Semester;
  fileUrl?: string;
  filePath?: string;
  fileSizeBytes?: number;
  verified: boolean;
  uploadedBy?: string;
  createdAt?: string;
}

export interface CBTQuestion {
  id: string;
  courseId: string;
  topic: string;
  prompt: string;
  promptLatex?: string;
  options: string[];
  correctOption: number;
  explanation: string;
  explanationLatex?: string;
}

export interface CBTAttempt {
  id: string;
  courseCode: string;
  mode: 'practice' | 'exam';
  total: number;
  score: number;
  answers: Record<number, number>;
  createdAt: string;
}

export interface StudentProfile {
  school: string;
  department: string;
  level: Level | string;
  semester: Semester | string;
}
