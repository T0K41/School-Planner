-- Rancang+ — Guru Kelas (teacher role + classes).
-- A teacher creates a class, gets a join code, and posts homework / announcements / timetable slots.
-- Students and parents join with the code and can only READ. Teachers never see student data and never
-- see who has joined (only a head-count). Everything is removed with the owning account.

-- 1. New role: teacher ------------------------------------------------------------------------------
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles
  add constraint profiles_role_check check (role in ('primary_student', 'secondary_student', 'parent', 'teacher'));

alter table public.profiles drop constraint if exists profiles_student_fields_required;
alter table public.profiles
  add constraint profiles_student_fields_required check (
    onboarding_completed = false
    or role in ('parent', 'teacher')
    or (school_name is not null and class_name is not null
        and school_level is not null and school_session is not null)
  );

-- A teacher is not a student: they cannot make a parent-link code.
create or replace function public.create_link_code()
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r text; c text;
begin
  if me is null then raise exception 'not_signed_in'; end if;
  select role into r from public.profiles where id = me;
  if r is null or r in ('parent', 'teacher') then raise exception 'students_only'; end if;
  delete from public.link_invites where child_id = me or expires_at < now();
  c := upper(replace(gen_random_uuid()::text, '-', ''));
  c := substr(c, 1, 5) || '-' || substr(c, 6, 5);
  insert into public.link_invites(code, child_id) values (c, me);
  return c;
end $$;

-- 2. Tables -----------------------------------------------------------------------------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  teacher_name text not null default '',
  name text not null check (char_length(btrim(name)) between 1 and 60),
  level text check (char_length(level) <= 30),
  school_name text check (char_length(school_name) <= 150),
  code text not null unique,
  created_at timestamptz not null default now()
);
create index if not exists classes_teacher_idx on public.classes (teacher_id, created_at desc);

create table if not exists public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (class_id, user_id)
);
create index if not exists class_members_user_idx on public.class_members (user_id);

create table if not exists public.class_items (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes(id) on delete cascade,
  kind text not null check (kind in ('hw', 'ann', 'tt')),
  title text check (char_length(btrim(title)) between 1 and 120),
  subject text check (char_length(subject) <= 60),
  body text check (char_length(body) <= 1000),
  due_date date,
  day_of_week smallint check (day_of_week between 1 and 7),
  start_time time,
  end_time time,
  room text check (char_length(room) <= 60),
  created_at timestamptz not null default now(),
  -- homework / announcements need a title; timetable slots need a day, time and subject
  constraint class_items_shape check (
    (kind in ('hw', 'ann') and title is not null)
    or (kind = 'tt' and day_of_week is not null and start_time is not null and subject is not null)
  )
);
create index if not exists class_items_class_idx on public.class_items (class_id, created_at desc);

-- 3. Helpers (security definer so the policies below never recurse into each other) ------------------
create or replace function public.is_class_teacher(cid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.classes c where c.id = cid and c.teacher_id = (select auth.uid()));
$$;
create or replace function public.is_class_member(cid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.class_members m where m.class_id = cid and m.user_id = (select auth.uid()));
$$;
revoke all on function public.is_class_teacher(uuid), public.is_class_member(uuid) from public, anon;
grant execute on function public.is_class_teacher(uuid), public.is_class_member(uuid) to authenticated;

-- 4. RLS --------------------------------------------------------------------------------------------
alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.class_items enable row level security;
revoke all on table public.classes, public.class_members, public.class_items from anon, authenticated;
-- Classes are created through create_class() and members through join_class(); no direct inserts.
grant select, update, delete on table public.classes to authenticated;
grant select, delete on table public.class_members to authenticated;
grant select, insert, update, delete on table public.class_items to authenticated;

drop policy if exists "classes_read" on public.classes;
create policy "classes_read" on public.classes for select to authenticated
  using (teacher_id = (select auth.uid()) or public.is_class_member(id));
drop policy if exists "classes_teacher_update" on public.classes;
create policy "classes_teacher_update" on public.classes for update to authenticated
  using (teacher_id = (select auth.uid())) with check (teacher_id = (select auth.uid()));
drop policy if exists "classes_teacher_delete" on public.classes;
create policy "classes_teacher_delete" on public.classes for delete to authenticated
  using (teacher_id = (select auth.uid()));

-- A member sees only their own membership row, and can leave.
drop policy if exists "members_own_read" on public.class_members;
create policy "members_own_read" on public.class_members for select to authenticated
  using (user_id = (select auth.uid()));
drop policy if exists "members_own_leave" on public.class_members;
create policy "members_own_leave" on public.class_members for delete to authenticated
  using (user_id = (select auth.uid()));

drop policy if exists "items_read" on public.class_items;
create policy "items_read" on public.class_items for select to authenticated
  using (public.is_class_teacher(class_id) or public.is_class_member(class_id));
drop policy if exists "items_teacher_write" on public.class_items;
create policy "items_teacher_write" on public.class_items for insert to authenticated
  with check (public.is_class_teacher(class_id));
drop policy if exists "items_teacher_update" on public.class_items;
create policy "items_teacher_update" on public.class_items for update to authenticated
  using (public.is_class_teacher(class_id)) with check (public.is_class_teacher(class_id));
drop policy if exists "items_teacher_delete" on public.class_items;
create policy "items_teacher_delete" on public.class_items for delete to authenticated
  using (public.is_class_teacher(class_id));

-- 5. RPCs -------------------------------------------------------------------------------------------
-- Teacher: create a class with a fresh code (format XXXX-XXXX).
create or replace function public.create_class(p_name text, p_level text, p_school text)
returns public.classes language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r text; n text; c text; rec public.classes; tries int := 0;
begin
  if me is null then raise exception 'not_signed_in'; end if;
  select role, full_name into r, n from public.profiles where id = me;
  if r is distinct from 'teacher' then raise exception 'teachers_only'; end if;
  loop
    c := upper(replace(gen_random_uuid()::text, '-', ''));
    c := substr(c, 1, 4) || '-' || substr(c, 5, 4);
    begin
      insert into public.classes(teacher_id, teacher_name, name, level, school_name, code)
      values (me, coalesce(n, ''), btrim(p_name), nullif(btrim(coalesce(p_level, '')), ''), nullif(btrim(coalesce(p_school, '')), ''), c)
      returning * into rec;
      return rec;
    exception when unique_violation then
      tries := tries + 1;
      if tries > 5 then raise; end if;
    end;
  end loop;
end $$;

-- Student / parent: join with a code. Returns the class id.
create or replace function public.join_class(p_code text)
returns uuid language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); r text; k text; cid uuid;
begin
  if me is null then raise exception 'not_signed_in'; end if;
  select role into r from public.profiles where id = me;
  if r is null or r = 'teacher' then raise exception 'not_for_teachers'; end if;
  k := upper(regexp_replace(coalesce(p_code, ''), '[^A-Za-z0-9]', '', 'g'));
  k := substr(k, 1, 4) || '-' || substr(k, 5, 4);
  select id into cid from public.classes where code = k;
  if cid is null then raise exception 'class_not_found'; end if;
  insert into public.class_members(class_id, user_id) values (cid, me) on conflict do nothing;
  return cid;
end $$;

-- Teacher: head-count only (never a list of people).
create or replace function public.class_member_count(cid uuid)
returns integer language sql stable security definer set search_path = '' as $$
  select case when public.is_class_teacher(cid)
              then (select count(*)::int from public.class_members m where m.class_id = cid)
              else 0 end;
$$;

revoke all on function public.create_class(text, text, text), public.join_class(text), public.class_member_count(uuid) from public, anon;
grant execute on function public.create_class(text, text, text), public.join_class(text), public.class_member_count(uuid) to authenticated;
