export const APP_NAME = 'FUTKIT';
export const APP_DESCRIPTION = 'FUTMINNA student study hub for notes, past questions, and CBT practice.';

export const LEVELS = ['100L', '200L', '300L', '400L', '500L'] as const;
export const SEMESTERS = ['1st', '2nd'] as const;
export const SCHOOLS = ['SEET', 'SICT', 'SIPET', 'SET', 'SPS', 'SLS', 'SAAT', 'SSTE', 'SIT'] as const;

export const DEPARTMENTS: Record<string, string[]> = {
  SEET: ['Electrical Engineering', 'Mechanical Engineering'],
  SICT: ['Computer Science', 'Cyber Security', 'Information Technology', 'Software Engineering'],
  SIPET: ['Chemical Engineering', 'Agricultural Engineering'],
  SET: ['Architecture', 'Estate Management'],
  SPS: ['Mathematics', 'Physics', 'Chemistry', 'Statistics'],
  SLS: ['Biochemistry', 'Microbiology'],
  SAAT: ['Agriculture', 'Food Science'],
  SSTE: ['Science Education', 'Technology Education'],
  SIT: ['Information Technology', 'Library and Information Technology'],
};

export const ROUTES = {
  home: '/',
  hub: '/hub',
  courses: '/courses',
  course: (code: string) => `/courses/${code.toLowerCase()}`,
  cbt: (code: string) => `/cbt/${code.toLowerCase()}`,
  tools: '/tools',
  library: '/library',
  admin: '/admin',
} as const;
