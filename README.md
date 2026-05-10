# BeachCheck La Ceiba

Mobile-first PWA for weather-first beach condition scoring, with community reports as local context.

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

## Supabase Setup

1. Create a Supabase project.
2. Open Supabase SQL Editor.
3. Run `supabase/schema.sql`.
4. Copy your project URL and anon key into `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

The app falls back to mock data if Supabase is not configured or empty.

## Deploy Next.js to Vercel

1. Push this repo to GitHub.
2. Import the repo in Vercel.
3. Framework preset: `Next.js`.
4. Add Environment Variables in Vercel:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

5. Deploy.

## Deploy Edge Function

Install and log in to the Supabase CLI, then link the project:

```bash
supabase login
supabase link --project-ref your-project-ref
```

Set Edge Function secrets:

```bash
supabase secrets set SUPABASE_URL=https://your-project.supabase.co
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

Deploy the weather engine:

```bash
supabase functions deploy update-beach-conditions
```

## Manual Function Test

```bash
curl -i -X POST \
  "https://your-project.supabase.co/functions/v1/update-beach-conditions" \
  -H "Authorization: Bearer your-anon-key"
```

Check `beach_conditions` in Supabase after the request.

## Hourly Cron Example

Do not add cron until the Edge Function has been tested manually.

In Supabase SQL Editor, enable `pg_cron` and `pg_net`, then schedule hourly execution:

```sql
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.schedule(
  'update-beach-conditions-hourly',
  '0 * * * *',
  $$
  select net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/update-beach-conditions',
    headers := jsonb_build_object(
      'Authorization', 'Bearer your-anon-key',
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  $$
);
```

Use a dedicated invocation secret later if you want to restrict scheduled access.

## Production Notes

- Never expose `SUPABASE_SERVICE_ROLE_KEY` in Vercel or client code.
- Use Vercel only for `NEXT_PUBLIC_*` browser-safe variables.
- Keep weather ingestion in the Edge Function, not the web app.
