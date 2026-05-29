# Step 0 — Supabase & local setup

Your project URL: **https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv**

## Checklist

### 1. Supabase project ✅

You already have project `imgxfkwnqoyhazzvethv`. Skip creating a new one.

### 2. Run database SQL

1. Open [SQL Editor](https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv/sql/new)
2. Paste and run **`supabase/setup.sql`** (entire file) → click **Run**
3. Paste and run **`supabase/storage.sql`** (entire file) → click **Run**

Expected: no errors. If tables already exist, `if not exists` keeps it safe.

### 3. Storage bucket

If you ran `storage.sql`, bucket `shop-photos` is created automatically (private, 5MB, jpeg/png/webp).

Optional UI check: [Storage](https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv/storage/buckets) → `shop-photos` → Public = **off**

### 4. Auth settings

1. [Authentication → Providers → Email](https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv/auth/providers)
   - Email enabled
2. [Authentication → Settings](https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv/settings/auth)
   - **Confirm email** → OFF (so login works without email OTP)
   - **JWT expiry** → `1200` (20 minutes)

### 5. Create admin user

1. [Authentication → Users](https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv/auth/users) → **Add user** → **Create new user**
2. Email: `sheikhahsanpgc2002@gmail.com`
3. Password: choose a strong password (save it — you’ll use it on `/login`)
4. **Auto Confirm User** → ON

### 6. Environment variables ✅

`.env.local` is configured with:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (use **anon** / **public** key from [API settings](https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv/settings/api))
- `SUPABASE_SERVICE_ROLE_KEY` (secret — never commit or expose in the browser)

Keys live under **Project Settings → API**.

### 7. Verify & run app

```bash
npm install
node scripts/verify-step0.mjs
npm run dev
```

Open http://localhost:3000/login and sign in with the admin email/password.

---

## Troubleshooting

| Error | Fix |
|-------|-----|
| `Table "areas" not found` | Run `supabase/setup.sql` |
| `shop-photos` not found | Run `supabase/storage.sql` |
| Service key starts with `yeyJ` | Re-copy **service_role** key from dashboard (no extra characters) |
| Invalid login credentials | User not created or wrong password; confirm email is OFF |
| Redirect loop on login | Check anon key matches project URL |

After `node scripts/verify-step0.mjs` passes, mark Step 0 complete in `MS_Foods_README.md`.
