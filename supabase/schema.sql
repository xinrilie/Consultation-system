-- Consultation System v2 schema
-- Run once in Supabase Dashboard > SQL Editor.
-- Auth providers: create users via the app register form or Dashboard > Authentication.

create extension if not exists "uuid-ossp";

-- ============================================================
-- profiles (extends auth.users, one row per user, single source for roles)
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('admin', 'student', 'faculty')),
  student_id text unique,        -- NPM, students only
  faculty_id text unique,        -- NIP/NIDN, faculty only
  department text,               -- study program (prodi)
  faculty_name text,             -- faculty (fakultas)
  specialization text,           -- expertise area, faculty only
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_profiles_role on public.profiles (role);
create index idx_profiles_email on public.profiles (email);

-- ============================================================
-- consultations
-- ============================================================
create table public.consultations (
  id uuid primary key default uuid_generate_v4(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  faculty_id uuid not null references public.profiles (id) on delete cascade,
  consultation_date date not null,
  start_time time,
  end_time time,
  purpose text not null,
  notes text,                    -- faculty notes after review
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'completed', 'cancelled')),
  rejection_reason text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint consultations_different_people check (student_id <> faculty_id)
);

create index idx_consultations_student on public.consultations (student_id);
create index idx_consultations_faculty on public.consultations (faculty_id);
create index idx_consultations_status on public.consultations (status);
create index idx_consultations_date on public.consultations (consultation_date desc);
-- One active request per student/faculty/day. Check-then-insert in the app
-- can race; this index makes the database the source of truth.
create unique index idx_consultations_active_booking
  on public.consultations (student_id, faculty_id, consultation_date)
  where status in ('pending', 'approved');

-- ============================================================
-- notifications
-- ============================================================
create table public.notifications (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  title text not null,
  message text not null,
  type text not null check (type in (
    'consultation_created', 'consultation_approved',
    'consultation_rejected', 'consultation_cancelled'
  )),
  is_read boolean not null default false,
  consultation_id uuid references public.consultations (id) on delete cascade,
  created_at timestamptz not null default now()
);

create index idx_notifications_user_created on public.notifications (user_id, created_at desc);
create index idx_notifications_user_unread on public.notifications (user_id) where is_read = false;

-- ============================================================
-- helpers
-- ============================================================

-- SECURITY DEFINER so RLS policies can read the caller's role
-- without recursing into the profiles policy.
create or replace function public.get_user_role(uid uuid)
returns text
language sql
security definer
set search_path = public
as $$
  select role from public.profiles where id = uid;
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- Keep identity and role columns immutable for non-admin sessions.
-- The app only updates editable columns, but a direct REST call with the
-- anon key could otherwise promote its own profile to admin.
create or replace function public.guard_profile_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is not null
     and coalesce(public.get_user_role(auth.uid()), '') <> 'admin' then
    new.id := old.id;
    new.email := old.email;
    new.role := old.role;
    new.student_id := old.student_id;
    new.faculty_id := old.faculty_id;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

create trigger trg_guard_profile_update
  before update on public.profiles
  for each row execute function public.guard_profile_update();

create trigger trg_consultations_updated_at
  before update on public.consultations
  for each row execute function public.touch_updated_at();

-- Create a profile row automatically when a user signs up.
-- Registration form passes profile fields in raw_user_meta_data.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id, email, full_name, role, student_id, faculty_id,
    department, faculty_name, specialization
  )
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    -- Never trust the signup metadata for admin; admins are promoted in SQL.
    case
      when new.raw_user_meta_data ->> 'role' = 'faculty' then 'faculty'
      else 'student'
    end,
    nullif(new.raw_user_meta_data ->> 'student_id', ''),
    nullif(new.raw_user_meta_data ->> 'faculty_id', ''),
    nullif(new.raw_user_meta_data ->> 'department', ''),
    nullif(new.raw_user_meta_data ->> 'faculty_name', ''),
    nullif(new.raw_user_meta_data ->> 'specialization', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Notify faculty when a consultation is created.
create or replace function public.notify_consultation_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (user_id, title, message, type, consultation_id)
  values (
    new.faculty_id,
    'New consultation request',
    'A student submitted a consultation request for ' || to_char(new.consultation_date, 'DD Mon YYYY') || '.',
    'consultation_created',
    new.id
  );
  return new;
end;
$$;

create trigger trg_notify_consultation_created
  after insert on public.consultations
  for each row execute function public.notify_consultation_created();

-- Notify the student when faculty approves or rejects, and faculty when a student cancels.
create or replace function public.notify_consultation_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status then
    if new.status = 'approved' then
      insert into public.notifications (user_id, title, message, type, consultation_id)
      values (new.student_id, 'Consultation approved',
        'Your consultation on ' || to_char(new.consultation_date, 'DD Mon YYYY') || ' was approved.',
        'consultation_approved', new.id);
    elsif new.status = 'rejected' then
      insert into public.notifications (user_id, title, message, type, consultation_id)
      values (new.student_id, 'Consultation rejected',
        'Your consultation on ' || to_char(new.consultation_date, 'DD Mon YYYY') || ' was rejected.' ||
        coalesce(' Reason: ' || new.rejection_reason, ''),
        'consultation_rejected', new.id);
    elsif new.status = 'cancelled' then
      insert into public.notifications (user_id, title, message, type, consultation_id)
      values (new.faculty_id, 'Consultation cancelled',
        'A consultation scheduled on ' || to_char(new.consultation_date, 'DD Mon YYYY') || ' was cancelled by the student.',
        'consultation_cancelled', new.id);
    end if;
  end if;
  return new;
end;
$$;

create trigger trg_notify_consultation_status
  after update on public.consultations
  for each row execute function public.notify_consultation_status_change();

-- Only the assigned faculty can review a pending request, and only the
-- owning student can cancel one. Immutable columns are pinned here too,
-- so a direct REST update cannot rewrite the other party or the schedule.
create or replace function public.guard_consultation_update()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  caller uuid := auth.uid();
  caller_role text;
begin
  if caller is null then
    return new;
  end if;

  caller_role := public.get_user_role(caller);

  if caller_role = 'admin' then
    return new;
  end if;

  new.id := old.id;
  new.student_id := old.student_id;
  new.faculty_id := old.faculty_id;
  new.consultation_date := old.consultation_date;
  new.start_time := old.start_time;
  new.end_time := old.end_time;
  new.purpose := old.purpose;
  new.created_at := old.created_at;

  if caller_role = 'student' then
    if old.student_id <> caller or old.status <> 'pending' or new.status <> 'cancelled' then
      raise exception 'Students can only cancel their own pending consultation';
    end if;
    new.notes := old.notes;
    new.rejection_reason := old.rejection_reason;
  elsif caller_role = 'faculty' then
    if old.faculty_id <> caller or old.status <> 'pending'
       or new.status not in ('approved', 'rejected') then
      raise exception 'Faculty can only review pending requests assigned to them';
    end if;
  else
    raise exception 'You are not allowed to update this consultation';
  end if;

  return new;
end;
$$;

create trigger trg_guard_consultation_update
  before update on public.consultations
  for each row execute function public.guard_consultation_update();

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles enable row level security;
alter table public.consultations enable row level security;
alter table public.notifications enable row level security;

-- profiles: own row, admins see all, faculty rows readable by any signed-in user (booking picker)
create policy "profiles select" on public.profiles
  for select to authenticated
  using (
    id = auth.uid()
    or public.get_user_role(auth.uid()) = 'admin'
    or role = 'faculty'
  );

create policy "profiles update own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles update admin" on public.profiles
  for update to authenticated
  using (public.get_user_role(auth.uid()) = 'admin')
  with check (public.get_user_role(auth.uid()) = 'admin');

-- consultations: participants and admins can read
create policy "consultations select" on public.consultations
  for select to authenticated
  using (
    student_id = auth.uid()
    or faculty_id = auth.uid()
    or public.get_user_role(auth.uid()) = 'admin'
  );

create policy "consultations insert student" on public.consultations
  for insert to authenticated
  with check (
    student_id = auth.uid()
    and public.get_user_role(auth.uid()) = 'student'
  );

-- faculty reviews consultations assigned to them
create policy "consultations update faculty" on public.consultations
  for update to authenticated
  using (
    faculty_id = auth.uid()
    and public.get_user_role(auth.uid()) = 'faculty'
  )
  with check (faculty_id = auth.uid());

-- student cancels own pending consultation
create policy "consultations cancel student" on public.consultations
  for update to authenticated
  using (
    student_id = auth.uid()
    and status = 'pending'
  )
  with check (
    student_id = auth.uid()
    and status = 'cancelled'
  );

create policy "consultations update admin" on public.consultations
  for update to authenticated
  using (public.get_user_role(auth.uid()) = 'admin')
  with check (public.get_user_role(auth.uid()) = 'admin');

-- no DELETE policy on purpose: cancellation is a status change, history stays.

-- notifications: own rows only
create policy "notifications select own" on public.notifications
  for select to authenticated
  using (user_id = auth.uid());

create policy "notifications update own" on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ============================================================
-- Realtime: stream notifications to the browser
-- ============================================================
alter publication supabase_realtime add table public.notifications;

-- ============================================================
-- Grants for Data API roles
-- (required when "Grant API access to new tables automatically" is off)
-- ============================================================
grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on public.profiles to authenticated;
grant select, insert, update, delete on public.consultations to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;

grant all on public.profiles to service_role;
grant all on public.consultations to service_role;
grant all on public.notifications to service_role;

grant execute on function public.get_user_role(uuid) to authenticated, service_role;
