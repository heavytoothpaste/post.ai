# Database setup (Supabase)

post.ai uses **Supabase** for auth and data: Postgres + built-in email/password auth. No separate "users" table for login—Supabase Auth stores that.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in.
2. **New project** → pick org, name (e.g. `post-ai`), database password, region.
3. Wait for the project to be ready.
4. In the dashboard: **Project Settings** → **API**:
   - Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - Copy **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## 2. Add env vars to the web app

In the **web** folder, create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

## 3. Run the schema in the SQL Editor

In Supabase: **SQL Editor** → **New query**. Paste and run the SQL below.

```sql
-- Extended profile (job-application basics). Auth users get a row here.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  location text,
  linkedin_url text,
  portfolio_url text,
  headline text,
  summary text,
  education jsonb default '[]'::jsonb,
  work_experience jsonb default '[]'::jsonb,
  skills text[] default '{}',
  resume_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Connections to external apps (Gmail, ChatGPT, Slack, etc.)
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  provider text not null check (provider in ('gmail', 'chatgpt', 'slack', 'notion', 'messages', 'calendar')),
  status text not null default 'disconnected' check (status in ('connected', 'disconnected', 'pending')),
  connected_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique(user_id, provider)
);

-- RLS: users can only read/write their own profile and connections
alter table public.profiles enable row level security;
alter table public.connections enable row level security;

create policy "Users can read own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Users can read own connections" on public.connections for select using (auth.uid() = user_id);
create policy "Users can insert own connections" on public.connections for insert with check (auth.uid() = user_id);
create policy "Users can update own connections" on public.connections for update using (auth.uid() = user_id);
create policy "Users can delete own connections" on public.connections for delete using (auth.uid() = user_id);

-- Create profile row when a user signs up (optional trigger)
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

## 4. Seed connection options (optional)

No seed needed—the app shows all providers; rows in `connections` are created when the user clicks "Connect".

## Schema summary

| Table       | Purpose |
|------------|---------|
| `auth.users` | Supabase built-in: email, encrypted password, etc. |
| `profiles`   | One per user: full name, phone, location, education, work experience, skills, resume URL. |
| `connections` | One row per user per provider (gmail, chatgpt, slack, notion, messages, calendar); `status` = connected / disconnected. |
