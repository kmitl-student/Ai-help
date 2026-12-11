-- StudyHub core schema: courses shared among members, personal status/grades.


-- Profiles ---------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', new.email),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  insert into public.notification_prefs (user_id) values (new.id);
  return new;
end;
$$;

-- Courses ----------------------------------------------------------------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  code text,
  name text not null,
  term text,
  owner_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  visibility text not null default 'members' check (visibility in ('members', 'public')),
  notebooklm_url text,
  max_absence int not null default 3,
  created_at timestamptz not null default now()
);

create table public.course_members (
  course_id uuid not null references public.courses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('owner', 'member')),
  joined_at timestamptz not null default now(),
  primary key (course_id, user_id)
);

-- Kept apart from courses so viewers of a public course cannot read the code and join as members.
create table public.course_invites (
  course_id uuid primary key references public.courses (id) on delete cascade,
  code text not null unique default substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)
);

-- Owner automatically becomes a member, and the course gets an invite code.
create or replace function public.add_owner_membership()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.course_members (course_id, user_id, role) values (new.id, new.owner_id, 'owner');
  insert into public.course_invites (course_id) values (new.id);
  return new;
end;
$$;

create trigger courses_add_owner after insert on public.courses
  for each row execute function public.add_owner_membership();

-- Shared course content --------------------------------------------------
create table public.class_sessions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  weekday int not null check (weekday between 0 and 6), -- 0 = Sunday
  start_time time not null,
  end_time time not null,
  room text
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  detail text,
  due_at timestamptz,
  link text,
  submit_via text check (submit_via in ('teams', 'gmail', 'web', 'classroom', 'paper', 'other')),
  source text not null default 'manual',
  external_id text,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  unique (course_id, source, external_id)
);
create index assignments_due_idx on public.assignments (due_at);

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  kind text not null default 'midterm' check (kind in ('midterm', 'final', 'quiz', 'other')),
  starts_at timestamptz not null,
  room text,
  topics text,
  created_by uuid references auth.users (id) on delete set null default auth.uid()
);

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  title text not null,
  url text not null,
  week int,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

create table public.summaries (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  source_type text not null check (source_type in ('video', 'note', 'pdf', 'file')),
  source_ref text,
  content_md text not null,
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- Personal data ----------------------------------------------------------
create table public.assignment_status (
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  status text not null default 'todo' check (status in ('todo', 'doing', 'done')),
  status_source text not null default 'manual', -- manual | teams | gmail | classroom
  score numeric,
  max_score numeric,
  updated_at timestamptz not null default now(),
  primary key (assignment_id, user_id)
);

create table public.course_grades (
  course_id uuid not null references public.courses (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  credits numeric not null default 3,
  grade text check (grade in ('A', 'B+', 'B', 'C+', 'C', 'D+', 'D', 'F')),
  primary key (course_id, user_id)
);

create table public.notification_prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  remind_before_hours int[] not null default '{24,3}',
  email_on boolean not null default false,
  push_on boolean not null default true
);

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Access helpers (security definer avoids RLS recursion) -----------------
create or replace function public.is_member(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from course_members where course_id = cid and user_id = auth.uid());
$$;

create or replace function public.is_owner(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from course_members where course_id = cid and user_id = auth.uid() and role = 'owner');
$$;

create or replace function public.can_view(cid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_member(cid) or exists (select 1 from courses where id = cid and visibility = 'public');
$$;

-- Join a course by invite code.
create or replace function public.join_course(invite text)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select course_id into cid from course_invites where code = invite;
  if cid is null then raise exception 'invalid invite code'; end if;
  insert into course_members (course_id, user_id) values (cid, auth.uid()) on conflict do nothing;
  return cid;
end;
$$;

-- Row Level Security -----------------------------------------------------
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.course_members enable row level security;
alter table public.course_invites enable row level security;
alter table public.class_sessions enable row level security;
alter table public.assignments enable row level security;
alter table public.exams enable row level security;
alter table public.videos enable row level security;
alter table public.summaries enable row level security;
alter table public.assignment_status enable row level security;
alter table public.course_grades enable row level security;
alter table public.notification_prefs enable row level security;

create policy "profiles readable by signed-in users" on public.profiles for select to authenticated using (true);
create policy "update own profile" on public.profiles for update using (id = auth.uid());

create policy "view course" on public.courses for select using (owner_id = auth.uid() or public.can_view(id));
create policy "create course" on public.courses for insert to authenticated with check (owner_id = auth.uid());
create policy "owner updates course" on public.courses for update using (public.is_owner(id));
create policy "owner deletes course" on public.courses for delete using (public.is_owner(id));

-- Member lists are visible to members only, even for public courses.
create policy "view members" on public.course_members for select using (public.is_member(course_id));
create policy "leave course" on public.course_members for delete using (user_id = auth.uid() or public.is_owner(course_id));

create policy "members read invite" on public.course_invites for select using (public.is_member(course_id));

-- Shared content: anyone who can view reads; members write; creator or owner edits/deletes.
do $$
declare t text;
begin
  foreach t in array array['class_sessions', 'assignments', 'exams', 'videos', 'summaries'] loop
    execute format('create policy "view %1$s" on public.%1$I for select using (public.can_view(course_id))', t);
    execute format('create policy "members add %1$s" on public.%1$I for insert to authenticated with check (public.is_member(course_id))', t);
  end loop;
  foreach t in array array['assignments', 'exams', 'videos', 'summaries'] loop
    execute format('create policy "edit %1$s" on public.%1$I for update using (created_by = auth.uid() or public.is_owner(course_id))', t);
    execute format('create policy "delete %1$s" on public.%1$I for delete using (created_by = auth.uid() or public.is_owner(course_id))', t);
  end loop;
end $$;
create policy "edit class_sessions" on public.class_sessions for update using (public.is_owner(course_id));
create policy "delete class_sessions" on public.class_sessions for delete using (public.is_owner(course_id));

-- Personal rows: only the owner of the row.
create policy "own status" on public.assignment_status for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own grades" on public.course_grades for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own prefs" on public.notification_prefs for all using (user_id = auth.uid()) with check (user_id = auth.uid());
