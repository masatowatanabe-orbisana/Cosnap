-- ============================================
-- Cosnap MVP Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ============================================
-- PROFILES
-- ============================================
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique not null,
  display_name text not null,
  role text not null check (role in ('cosplayer', 'photographer', 'fan')),
  bio text,
  profile_image_url text,
  country text,
  language text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

-- ============================================
-- POSTS
-- ============================================
create table public.posts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  image_url text not null,
  title text,
  caption text,
  work_name text not null,
  character_name text not null,
  location_name text not null,
  location_lat double precision,
  location_lng double precision,
  location_place_id text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.posts enable row level security;

create policy "Posts are viewable by everyone"
  on public.posts for select using (true);

create policy "Authenticated users can create posts"
  on public.posts for insert with check (auth.uid() = user_id);

create policy "Users can update own posts"
  on public.posts for update using (auth.uid() = user_id);

create policy "Users can delete own posts"
  on public.posts for delete using (auth.uid() = user_id);

-- ============================================
-- LIKES
-- ============================================
create table public.likes (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  post_id uuid references public.posts(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  unique(user_id, post_id)
);

alter table public.likes enable row level security;

create policy "Likes are viewable by everyone"
  on public.likes for select using (true);

create policy "Authenticated users can like"
  on public.likes for insert with check (auth.uid() = user_id);

create policy "Users can unlike own likes"
  on public.likes for delete using (auth.uid() = user_id);

-- ============================================
-- FOLLOWS
-- ============================================
create table public.follows (
  id uuid default uuid_generate_v4() primary key,
  follower_user_id uuid references public.profiles(id) on delete cascade not null,
  following_user_id uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz default now() not null,
  unique(follower_user_id, following_user_id),
  check (follower_user_id != following_user_id)
);

alter table public.follows enable row level security;

create policy "Follows are viewable by everyone"
  on public.follows for select using (true);

create policy "Authenticated users can follow"
  on public.follows for insert with check (auth.uid() = follower_user_id);

create policy "Users can unfollow"
  on public.follows for delete using (auth.uid() = follower_user_id);

-- ============================================
-- STORAGE BUCKET
-- ============================================
-- Create storage bucket for post images and profile images
-- Run these in SQL Editor or create manually in Supabase Dashboard:
--
-- insert into storage.buckets (id, name, public) values ('posts', 'posts', true);
-- insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
--
-- create policy "Anyone can view post images"
--   on storage.objects for select using (bucket_id = 'posts');
--
-- create policy "Authenticated users can upload post images"
--   on storage.objects for insert with check (bucket_id = 'posts' and auth.role() = 'authenticated');
--
-- create policy "Users can delete own post images"
--   on storage.objects for delete using (bucket_id = 'posts' and auth.uid()::text = (storage.foldername(name))[1]);
--
-- create policy "Anyone can view avatars"
--   on storage.objects for select using (bucket_id = 'avatars');
--
-- create policy "Authenticated users can upload avatars"
--   on storage.objects for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');
--
-- create policy "Users can update own avatars"
--   on storage.objects for update using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- ============================================
-- INDEXES
-- ============================================
create index posts_user_id_idx on public.posts(user_id);
create index posts_work_name_idx on public.posts(work_name);
create index posts_character_name_idx on public.posts(character_name);
create index posts_location_name_idx on public.posts(location_name);
create index posts_created_at_idx on public.posts(created_at desc);
create index likes_post_id_idx on public.likes(post_id);
create index likes_user_id_idx on public.likes(user_id);
create index follows_follower_idx on public.follows(follower_user_id);
create index follows_following_idx on public.follows(following_user_id);
