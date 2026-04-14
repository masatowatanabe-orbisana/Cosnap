# Cosnap - Cosplay Photo SNS

Cosnap is a cosplay-focused photo sharing platform where cosplayers, photographers, and fans can post, discover, and engage with cosplay photography.

## Features

- User registration with roles (Cosplayer / Photographer / Fan)
- Photo posting with work name, character name, and location
- Like and follow system
- Search by work, character, or location
- User profiles with follower/following counts

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript**
- **Supabase** (Auth, Database, Storage)
- **Tailwind CSS**

## Setup

### 1. Clone and Install

```bash
git clone <repo-url>
cd cosnap
npm install
```

### 2. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Note your **Project URL** and **anon public key** from Settings > API

### 3. Environment Variables

Create a `.env.local` file (use `.env.local.example` as template):

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon/public key |

### 4. Database Setup

1. Open the **SQL Editor** in your Supabase dashboard
2. Run `supabase/schema.sql` to create tables and RLS policies
3. Run `supabase/storage.sql` to create storage buckets and policies

### 5. Supabase Auth Configuration

In your Supabase dashboard under Authentication > Settings:

- Make sure **Email** provider is enabled
- For MVP, you may want to disable **Confirm email** to skip email verification

### 6. Storage Buckets

The `supabase/storage.sql` script creates two public buckets:

- `posts` - for post images
- `avatars` - for profile images

If you prefer to create them manually:
1. Go to Storage in Supabase dashboard
2. Create bucket `posts` (public)
3. Create bucket `avatars` (public)
4. Add appropriate RLS policies (see `supabase/storage.sql`)

### 7. Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Project Structure

```
cosnap/
  app/
    page.tsx              # Home feed
    login/page.tsx        # Login
    signup/page.tsx       # Registration
    posts/new/page.tsx    # Create post
    posts/[id]/page.tsx   # Post detail
    profile/[username]/   # User profile
    settings/profile/     # Edit profile
    search/page.tsx       # Search
  components/
    header.tsx            # App header/nav
    post-card.tsx         # Post card component
    like-button.tsx       # Like toggle
    follow-button.tsx     # Follow toggle
  lib/
    types.ts              # TypeScript types
    supabase/client.ts    # Browser Supabase client
    supabase/server.ts    # Server Supabase client
    supabase/middleware.ts # Session refresh
    actions/auth.ts       # Auth server actions
    actions/posts.ts      # Post server actions
    actions/likes.ts      # Like server actions
    actions/follows.ts    # Follow server actions
    actions/profile.ts    # Profile server actions
  supabase/
    schema.sql            # Database schema
    storage.sql           # Storage bucket setup
  proxy.ts                # Next.js proxy (session middleware)
```

## Database Schema

- **profiles** - User profiles (linked to auth.users)
- **posts** - Photo posts with work/character/location metadata
- **likes** - Post likes (unique per user per post)
- **follows** - User follow relationships

See `supabase/schema.sql` for full schema including indexes and RLS policies.

## Deploy to Vercel

1. Push your code to GitHub
2. Import the repository in [Vercel](https://vercel.com)
3. Add environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
4. Deploy

The app works with Vercel's default Next.js settings out of the box.
