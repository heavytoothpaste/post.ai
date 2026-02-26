# post.ai — Web app

Landing, auth, dashboard (connections), and job application profile.

## Database (Supabase)

Login and profile data are stored in **Supabase** (Postgres + built-in email/password auth). See **[DATABASE.md](./DATABASE.md)** for:

1. Creating a Supabase project
2. Adding `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` to `.env.local`
3. Running the SQL schema (tables `profiles`, `connections`, RLS, trigger)

## Run

```bash
cp .env.local.example .env.local
# Edit .env.local with your Supabase URL and anon key

npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). **Sign in** / **Create account** → **Dashboard** (connect Gmail, ChatGPT, Slack, Notion, Messages, Calendar) and **Job application profile** (contact, education, work experience, skills).
