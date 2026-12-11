# Astrospace

A mobile-first, space-themed social platform for astronomy & astrophotography enthusiasts built with **Next.js (App Router)**, **Supabase (PostgreSQL + Google Auth)**, and **Cloudflare R2 (Presigned Object Storage)**.

## Core Features

- **3 Mobile-First Tabs**:
  - **Community (`/`)**: User-uploaded astrophotography, sky logs, category filters (`Deep Sky`, `Planetary`, `Lunar`, `Milky Way`, `Aurora`, `Solar`, `Equipment`), starburst likes, comments, and bookmarks.
  - **Trending (`/trending`)**: Official cosmic dispatches and sky alerts published by Astrospace Admins.
  - **My Profile (`/profile`)**: Google Auth sign-in/sign-out, observatory settings (handle, bio, telescope rig, location, Bortle class, units, media preferences), plus My Posts & Saved captures.
- **Direct Cloudflare R2 Media Uploads**: Client requests a short-lived presigned `PUT` URL from `/api/upload/presign` and streams images/videos directly to R2.
- **Preview Mode Out of the Box**: Renders curated cosmic preview content until you add your Supabase and Cloudflare R2 credentials.

## Setup Guide

### 1. Environment Variables
Copy `.env.example` to `.env.local` and fill in your credentials:

```bash
cp .env.example .env.local
```

### 2. Supabase Database & Google Auth
1. Open your Supabase project → **SQL Editor** and run `supabase/schema.sql`.
2. Go to **Authentication → Providers → Google**, enable Google Auth, and add your Google Cloud OAuth Client ID & Secret.
3. Under **Authentication → URL Configuration**:
   - Site URL: `http://localhost:3000` (or your production domain)
   - Redirect URLs: `http://localhost:3000/auth/callback`
4. To promote your account to **Admin** (so you can publish to the **Trending** tab), run in the SQL Editor after signing in once:
   ```sql
   update public.profiles set role = 'admin' where id = '<YOUR_USER_UUID>';
   ```

### 3. Cloudflare R2 Object Storage
1. Create an R2 bucket (e.g., `astrospace-media`) and enable Public Development URL (`r2.dev`) or connect a custom domain for `R2_PUBLIC_URL`.
2. Create an R2 API Token with **Object Read & Write** permissions for your bucket.
3. Configure **CORS Policy** on your R2 bucket so browser `PUT` uploads succeed:
   ```json
   [
     {
       "AllowedOrigins": ["http://localhost:3000", "https://your-production-domain.com"],
       "AllowedMethods": ["GET", "PUT", "HEAD"],
       "AllowedHeaders": ["Content-Type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

### 4. Run Locally
```bash
pnpm dev
```
