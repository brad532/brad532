create extension if not exists pgcrypto;

create type public.app_role as enum ('listener', 'creator', 'moderator', 'admin', 'founder');
create type public.creator_review_status as enum ('not_applied', 'pending', 'approved', 'rejected');
create type public.stream_status as enum ('scheduled', 'live', 'ended', 'cancelled');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  display_name text not null default 'New listener',
  avatar_url text,
  bio text,
  role public.app_role not null default 'listener',
  creator_status public.creator_review_status not null default 'not_applied',
  is_suspended boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint username_format check (username is null or username ~ '^[a-zA-Z0-9_]{3,24}$')
);

create table public.streams (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 120),
  description text not null default '',
  category text not null default 'Music',
  room_name text not null unique,
  status public.stream_status not null default 'scheduled',
  is_premium boolean not null default false,
  scheduled_at timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  stream_id uuid not null references public.streams(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now()
);

create table public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  creator_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, creator_id),
  check (follower_id <> creator_id)
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  stream_id uuid references public.streams(id) on delete set null,
  reported_user_id uuid references public.profiles(id) on delete set null,
  reason text not null check (char_length(reason) between 3 and 500),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create index streams_status_created_idx on public.streams(status, created_at desc);
create index streams_creator_idx on public.streams(creator_id);
create index chat_stream_created_idx on public.chat_messages(stream_id, created_at);
create index reports_status_created_idx on public.reports(status, created_at);

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('founder','admin','moderator') and is_suspended = false) $$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data->>'display_name',''), split_part(coalesce(new.email,''),'@',1), 'New listener'));
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;
alter table public.streams enable row level security;
alter table public.chat_messages enable row level security;
alter table public.follows enable row level security;
alter table public.reports enable row level security;

create policy "Profiles readable" on public.profiles
for select using (is_suspended = false or id = auth.uid() or public.is_staff());
create policy "Users update own profile" on public.profiles
for update using (id = auth.uid() and is_suspended = false)
with check (id = auth.uid() and role = (select p.role from public.profiles p where p.id = auth.uid()));

create policy "Live and scheduled streams readable" on public.streams
for select using (status in ('live','scheduled') or creator_id = auth.uid() or public.is_staff());
create policy "Approved creators create streams" on public.streams
for insert with check (
  creator_id = auth.uid() and exists (
    select 1 from public.profiles p where p.id = auth.uid()
    and p.is_suspended = false and (p.role in ('founder','admin','moderator') or (p.role = 'creator' and p.creator_status = 'approved'))
  )
);
create policy "Creators manage own streams" on public.streams
for update using (creator_id = auth.uid() or public.is_staff())
with check (creator_id = auth.uid() or public.is_staff());

create policy "Chat readable to authenticated users" on public.chat_messages
for select using (auth.uid() is not null);
create policy "Users post own chat" on public.chat_messages
for insert with check (user_id = auth.uid() and exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_suspended = false));

create policy "Follows readable" on public.follows for select using (true);
create policy "Users follow as themselves" on public.follows for insert with check (follower_id = auth.uid());
create policy "Users unfollow as themselves" on public.follows for delete using (follower_id = auth.uid());

create policy "Users submit reports" on public.reports for insert with check (reporter_id = auth.uid());
create policy "Staff review reports" on public.reports for select using (public.is_staff());
create policy "Staff update reports" on public.reports for update using (public.is_staff()) with check (public.is_staff());

-- After creating the founder account, promote it manually:
-- update public.profiles set role = 'founder', creator_status = 'approved' where id = '<AUTH_USER_UUID>';
-- Never expose the Supabase service-role key in browser code.
