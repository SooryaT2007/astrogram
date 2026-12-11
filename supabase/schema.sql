-- Astrospace Supabase Schema & Row Level Security
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard/project/_/sql)

create extension if not exists pgcrypto;

-- 1. Profiles table linked to auth.users
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique,
  full_name text,
  avatar_url text,
  bio text not null default '',
  telescope text not null default '',
  location text not null default '',
  bortle_class smallint check (bortle_class between 1 and 9),
  role text not null default 'member' check (role in ('member', 'admin')),
  preferred_units text not null default 'metric' check (preferred_units in ('metric', 'imperial')),
  high_res_media boolean not null default true,
  sky_alerts boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Prevent non-admins from escalating their own role via client updates
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    if auth.role() = 'authenticated' then
      raise exception 'Role changes must be performed by an administrator';
    end if;
  end if;
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_profile_protect_role on public.profiles;
create trigger on_profile_protect_role
  before update on public.profiles
  for each row execute function public.protect_profile_role();

-- Auto-create profile when a user signs up via Google Auth
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_handle text;
  final_handle text;
begin
  base_handle := lower(
    regexp_replace(
      coalesce(
        new.raw_user_meta_data ->> 'preferred_username',
        split_part(coalesce(new.email, 'stargazer'), '@', 1)
      ),
      '[^a-z0-9_]',
      '',
      'g'
    )
  );
  if length(base_handle) < 3 then
    base_handle := 'stargazer';
  end if;
  final_handle := left(base_handle, 18) || '_' || substr(replace(new.id::text, '-', ''), 1, 4);

  insert into public.profiles (id, username, full_name, avatar_url)
  values (
    new.id,
    final_handle,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', 'Cosmic Explorer'),
    coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture')
  )
  on conflict (id) do update
  set
    full_name = coalesce(excluded.full_name, public.profiles.full_name),
    avatar_url = coalesce(excluded.avatar_url, public.profiles.avatar_url);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. Posts table (Community = user posts, Trending = admin posts)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  feed_type text not null default 'community' check (feed_type in ('community', 'trending')),
  title text,
  caption text not null check (char_length(caption) between 1 and 2000),
  category text not null default 'Deep Sky',
  target_object text,
  equipment text,
  bortle_class smallint check (bortle_class between 1 and 9),
  media_url text,
  media_key text,
  media_type text check (media_type in ('image', 'video')),
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  is_pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists posts_feed_created_idx on public.posts (feed_type, created_at desc);
create index if not exists posts_author_idx on public.posts (author_id, created_at desc);

-- 3. Post likes (Starbursts)
create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 4. Post bookmarks
create table if not exists public.post_bookmarks (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 5. Post comments
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 800),
  created_at timestamptz not null default now()
);

create index if not exists post_comments_post_idx on public.post_comments (post_id, created_at asc);

-- Counter triggers for likes & comments
create or replace function public.sync_post_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.posts set likes_count = likes_count + 1 where id = new.post_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.posts set likes_count = greatest(0, likes_count - 1) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_post_like_change on public.post_likes;
create trigger on_post_like_change
  after insert or delete on public.post_likes
  for each row execute function public.sync_post_likes_count();

create or replace function public.sync_post_comments_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if (tg_op = 'INSERT') then
    update public.posts set comments_count = comments_count + 1 where id = new.post_id;
    return new;
  elsif (tg_op = 'DELETE') then
    update public.posts set comments_count = greatest(0, comments_count - 1) where id = old.post_id;
    return old;
  end if;
  return null;
end;
$$;

drop trigger if exists on_post_comment_change on public.post_comments;
create trigger on_post_comment_change
  after insert or delete on public.post_comments
  for each row execute function public.sync_post_comments_count();

-- 6. Row Level Security
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_bookmarks enable row level security;
alter table public.post_comments enable row level security;

-- Helper to check admin role
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = uid and role = 'admin'
  );
$$;

-- Profiles policies
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select
  using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Posts policies
drop policy if exists "Posts are viewable by everyone" on public.posts;
create policy "Posts are viewable by everyone"
  on public.posts for select
  using (true);

drop policy if exists "Members can publish community posts" on public.posts;
create policy "Members can publish community posts"
  on public.posts for insert
  with check (
    auth.uid() = author_id
    and (
      feed_type = 'community'
      or (feed_type = 'trending' and public.is_admin(auth.uid()))
    )
  );

drop policy if exists "Authors or admins can delete posts" on public.posts;
create policy "Authors or admins can delete posts"
  on public.posts for delete
  using (auth.uid() = author_id or public.is_admin(auth.uid()));

-- Likes policies
drop policy if exists "Likes are viewable by everyone" on public.post_likes;
create policy "Likes are viewable by everyone"
  on public.post_likes for select
  using (true);

drop policy if exists "Authenticated users can like posts" on public.post_likes;
create policy "Authenticated users can like posts"
  on public.post_likes for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can unlike own likes" on public.post_likes;
create policy "Users can unlike own likes"
  on public.post_likes for delete
  using (auth.uid() = user_id);

-- Bookmarks policies
drop policy if exists "Users can view own bookmarks" on public.post_bookmarks;
create policy "Users can view own bookmarks"
  on public.post_bookmarks for select
  using (auth.uid() = user_id);

drop policy if exists "Users can bookmark posts" on public.post_bookmarks;
create policy "Users can bookmark posts"
  on public.post_bookmarks for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can remove own bookmarks" on public.post_bookmarks;
create policy "Users can remove own bookmarks"
  on public.post_bookmarks for delete
  using (auth.uid() = user_id);

-- Comments policies
drop policy if exists "Comments are viewable by everyone" on public.post_comments;
create policy "Comments are viewable by everyone"
  on public.post_comments for select
  using (true);

drop policy if exists "Authenticated users can post comments" on public.post_comments;
create policy "Authenticated users can post comments"
  on public.post_comments for insert
  with check (auth.uid() = author_id);

drop policy if exists "Authors or admins can delete comments" on public.post_comments;
create policy "Authors or admins can delete comments"
  on public.post_comments for delete
  using (auth.uid() = author_id or public.is_admin(auth.uid()));

-- 7. Explicit Schema & Table Grants for Supabase API roles (RLS still enforces row ownership)
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.posts, public.post_likes, public.post_comments to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.posts, public.post_likes, public.post_bookmarks, public.post_comments to authenticated;
grant execute on function public.is_admin(uuid) to anon, authenticated;

-- Backfill profiles for any existing auth.users rows created before running schema.sql
insert into public.profiles (id, username, full_name, avatar_url)
select
  u.id,
  'stargazer_' || substr(replace(u.id::text, '-', ''), 1, 6),
  coalesce(u.raw_user_meta_data ->> 'full_name', u.raw_user_meta_data ->> 'name', 'Cosmic Explorer'),
  coalesce(u.raw_user_meta_data ->> 'avatar_url', u.raw_user_meta_data ->> 'picture')
from auth.users u
on conflict (id) do nothing;

-- To promote your account to Admin (so you can publish to the Trending tab):
-- update public.profiles set role = 'admin' where id = '<YOUR_USER_UUID>';
-- To move any previously uploaded admin posts into Trending:
-- update public.posts p set feed_type = 'trending' from public.profiles pr where p.author_id = pr.id and pr.role = 'admin';
