-- Newer Supabase projects do not expose new tables to the API roles automatically.
-- These grants let the app reach the tables; Row Level Security (0001) still decides which rows.

grant usage on schema public to anon, authenticated;

-- Signed-in users: full access, limited row by row by RLS.
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Visitors who are not signed in may read public courses and their shared content only.
grant select on public.courses, public.class_sessions, public.assignments, public.exams, public.videos, public.summaries
  to anon;

-- Helpers used inside RLS policies.
grant execute on function public.is_member(uuid), public.is_owner(uuid), public.can_view(uuid) to anon, authenticated;

-- Only signed-in users may join a course.
revoke execute on function public.join_course(text) from public, anon;
grant execute on function public.join_course(text) to authenticated;
