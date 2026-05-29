# Deploy MS Foods to Vercel

## Prerequisites

- [ ] Supabase project configured ([`supabase/STEP0.md`](supabase/STEP0.md))
- [ ] `npm run verify:step0` passes locally
- [ ] `npm run build` passes locally

## 1. Push to GitHub

```bash
git add .
git commit -m "MS Foods shop management app"
git push origin main
```

## 2. Import on Vercel

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your GitHub repository
3. Framework preset: **Next.js** (auto-detected)
4. Root directory: `.` (project root)

## 3. Environment variables

Add these in **Project → Settings → Environment Variables** (Production, Preview, Development):

| Variable | Value |
|----------|--------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://YOUR_PROJECT.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (secret) |

Copy values from Supabase → **Project Settings → API**.

## 4. Deploy

Click **Deploy**. Vercel runs `npm run build` automatically.

## 5. Smoke test (production)

After deploy, verify:

- [ ] `/login` loads
- [ ] Sign in with admin user
- [ ] Add an **area** and **sub area**
- [ ] Add a **distributor** and **staff**
- [ ] **Add shop** with optional fields + photo
- [ ] **Shops list** — filters work, expand row, export PDF
- [ ] **Shop detail** — photos, maps link, edit, delete
- [ ] Sign out works (desktop + mobile)

## Mobile QA checklist

- [ ] Bottom navigation on phone; top nav on desktop
- [ ] No horizontal page scroll
- [ ] Shop filters: 2 columns on small screens
- [ ] Tap targets feel comfortable (44px+ on primary actions)

## Troubleshooting

| Issue | Fix |
|-------|-----|
| Login fails in production | Check env vars; confirm admin user exists in Supabase Auth |
| Photos don’t load | Confirm `shop-photos` bucket + storage policies; check `next.config.mjs` image domains |
| 500 on shops page | Run SQL from `supabase/setup.sql` on your Supabase project |
| Session expires quickly | Supabase Auth → JWT expiry = 1200 seconds |
