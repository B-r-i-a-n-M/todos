-- =============================================================
-- Smart Task Manager — Supabase Schema
-- Run this in Supabase Dashboard → SQL Editor
-- =============================================================

-- profiles: stores user theme preference + Google tokens
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  theme text default 'midnight',
  google_access_token text,
  google_refresh_token text,
  google_token_expiry timestamptz,
  google_calendar_sync boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- tasks: core task table
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  description text,
  due_date date,
  due_time time,
  priority text check (priority in ('low','medium','high')) default 'medium',
  completed boolean default false,
  google_event_id text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.tasks enable row level security;

-- Profiles RLS policies
create policy "Users read own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users update own profile"
  on public.profiles for update
  using (auth.uid() = id);

create policy "Users insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Tasks RLS policies
create policy "Users read own tasks"
  on public.tasks for select
  using (auth.uid() = user_id);

create policy "Users insert own tasks"
  on public.tasks for insert
  with check (auth.uid() = user_id);

create policy "Users update own tasks"
  on public.tasks for update
  using (auth.uid() = user_id);

create policy "Users delete own tasks"
  on public.tasks for delete
  using (auth.uid() = user_id);

-- Auto-create profile on sign-up
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
