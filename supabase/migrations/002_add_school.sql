-- Lets one database hold several schools. Existing students become NU Fairview.
-- Run once in Supabase > SQL Editor.
alter table public.students
  add column if not exists school text not null default 'nu';

-- Section is optional for schools that don't split interns by section.
alter table public.students
  alter column section set default '';
