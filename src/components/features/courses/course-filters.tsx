"use client";

import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { LEVELS, SCHOOLS, SEMESTERS } from '@/config/constants';

export type CourseFiltersState = { q: string; school: string; level: string; semester: string };

export function CourseFilters({ value, onChange }: { value: CourseFiltersState; onChange: (next: CourseFiltersState) => void }) {
  return (
    <div className="rounded-2xl border border-line bg-paper p-4 shadow-[0_2px_4px_#0f172a05]">
      <div className="grid gap-3 md:grid-cols-[1.2fr_.8fr_.6fr_.6fr]">
        <label className="grid gap-1.5 text-sm font-semibold">
          Search
          <Input value={value.q} onChange={(e) => onChange({ ...value, q: e.target.value })} placeholder="Search by code or title..." aria-label="Search courses" />
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          School
          <Select value={value.school} onChange={(e) => onChange({ ...value, school: e.target.value })}>
            <option value="All">All schools</option>
            {SCHOOLS.map((s) => <option key={s} value={s}>{s}</option>)}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Level
          <Select value={value.level} onChange={(e) => onChange({ ...value, level: e.target.value })}>
            <option value="All">All levels</option>
            {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
          </Select>
        </label>
        <label className="grid gap-1.5 text-sm font-semibold">
          Semester
          <Select value={value.semester} onChange={(e) => onChange({ ...value, semester: e.target.value })}>
            <option value="All">All semesters</option>
            {SEMESTERS.map((s) => <option key={s} value={s}>{s} semester</option>)}
          </Select>
        </label>
      </div>
    </div>
  );
}
