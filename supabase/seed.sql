-- Idempotent starter catalog for FUTKIT (100L-400L only).
-- Paste into Supabase Dashboard -> SQL Editor and Run.

insert into public.schools (code, name) values
  ('SEET', 'SEET'),
  ('SICT', 'SICT'),
  ('SIPET', 'SIPET'),
  ('SET', 'SET'),
  ('SPS', 'SPS'),
  ('SLS', 'SLS'),
  ('SAAT', 'SAAT'),
  ('SSTE', 'SSTE'),
  ('SIT', 'SIT')
on conflict (code) do nothing;

insert into public.departments (school_id, name)
select s.id, d.name
from public.schools s
join (values
  ('SEET', 'Electrical Engineering'),
  ('SEET', 'Mechanical Engineering'),
  ('SICT', 'Computer Science'),
  ('SICT', 'Cyber Security'),
  ('SICT', 'Information Technology'),
  ('SICT', 'Software Engineering'),
  ('SIPET', 'Chemical Engineering'),
  ('SIPET', 'Agricultural Engineering'),
  ('SET', 'Architecture'),
  ('SET', 'Estate Management'),
  ('SPS', 'Mathematics'),
  ('SPS', 'Physics'),
  ('SPS', 'Chemistry'),
  ('SPS', 'Statistics'),
  ('SLS', 'Biochemistry'),
  ('SLS', 'Microbiology'),
  ('SAAT', 'Agriculture'),
  ('SAAT', 'Food Science'),
  ('SSTE', 'Science Education'),
  ('SSTE', 'Technology Education'),
  ('SIT', 'Information Technology'),
  ('SIT', 'Library and Information Technology')
) as d(school_code, name) on d.school_code = s.code
on conflict (school_id, name) do nothing;

-- Starter demo courses; replace/expand with verified FUTMINNA course outlines.
insert into public.courses (code, title, units, level, semester, department_id)
select v.code, v.title, v.units, v.level, v.semester, d.id
from (values
  ('MTH101', 'Elementary Mathematics I', 3, '100L', '1st', null::text, null::text),
  ('COS101', 'Introduction to Computer Science', 3, '100L', '1st', 'Computer Science', 'SICT'),
  ('CHM101', 'General Chemistry I', 3, '100L', '1st', 'Chemistry', 'SPS'),
  ('PHY102', 'General Physics II', 2, '100L', '2nd', null::text, null::text),
  ('CSC201', 'Computer Programming I', 3, '200L', '1st', 'Computer Science', 'SICT')
) as v(code, title, units, level, semester, dept_name, school_code)
left join public.schools s on s.code = v.school_code
left join public.departments d on d.school_id = s.id and d.name = v.dept_name
on conflict (code) do nothing;

select
  (select count(*) from public.schools) as schools,
  (select count(*) from public.departments) as departments,
  (select count(*) from public.courses) as courses;
