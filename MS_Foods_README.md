# MS Foods — Shop Management Web App

A mobile-first web application for MS Foods Pakistan to manage shops, distributors, staff, and areas. Built with Next.js 14, Supabase, and shadcn/ui.

**Development principles:** Use shadcn primitives + reusable wrappers in `src/components/common/`. Mobile-first layout (44px tap targets, bottom nav). Minimize round-trips — batch reads, cache with `unstable_cache`, show loading states (`LoadingButton`, skeletons). Cap Supabase calls at **10 seconds** (abort or timeout + user-friendly error).

---

## Project Overview

MS Foods is a food manufacturer that sells products through distributors. Each distributor has order bookers (who take orders from shops) and salesmen (who deliver orders). This app lets the admin record and manage all shops, link them to distributors and staff, track location, and export reports.

**Single admin user. No public registration.**

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth (email + password) |
| File Storage | Supabase Storage (shop photos) |
| Caching | Next.js `unstable_cache` + `revalidatePath` |
| PDF Export | `jsPDF` + `jspdf-autotable` (client-side) |
| Deployment | Vercel |

---

## Environment Variables

Create a `.env.local` file in the root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

---

## Supabase Setup

### 1. Auth Configuration

- Go to Supabase Dashboard → Authentication → Settings
- Disable "Enable email confirmations" (no OTP on login)
- Set JWT expiry to **1200 seconds** (20 minutes idle session)
- Only one user will ever be registered: `sheikhahsanpgc2002@gmail.com`
- Manually create this user in Supabase Auth dashboard. No sign-up route needed in the app.

### 2. Storage Bucket

Create a bucket named `shop-photos`:
- Public: **false** (use signed URLs)
- Max file size: 5MB per photo
- Allowed MIME types: `image/jpeg`, `image/png`, `image/webp`

### 3. Database Schema

Run the following SQL in Supabase SQL Editor in order:

```sql
-- AREAS
create table areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- SUB AREAS
create table sub_areas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  area_id uuid references areas(id) on delete cascade,
  created_at timestamptz default now()
);

-- DISTRIBUTORS
create table distributors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz default now()
);

-- STAFF (Order Bookers and Salesmen — same table, role tag)
-- role: 'OB' = Order Booker, 'SM' = Salesman, 'Both' = Both
create table staff (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  role text not null check (role in ('OB', 'SM', 'Both')),
  distributor_id uuid references distributors(id) on delete set null,
  created_at timestamptz default now()
);

-- SHOPS
create table shops (
  id uuid primary key default gen_random_uuid(),
  name text,
  shopkeeper_name text,
  phone text,
  category text check (category in ('A', 'A+', 'B', 'B+')),
  address text,
  lat numeric(10, 7),
  lng numeric(10, 7),
  hint text,
  area_id uuid references areas(id) on delete set null,
  sub_area_id uuid references sub_areas(id) on delete set null,
  distributor_id uuid references distributors(id) on delete set null,
  is_main_point boolean default false,
  created_at timestamptz default now()
);

-- SHOP DISTRIBUTOR HISTORY
-- Auto-log every time a shop's distributor changes
create table shop_distributor_history (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade,
  distributor_id uuid references distributors(id) on delete set null,
  distributor_name text, -- store name snapshot in case distributor is deleted later
  assigned_at timestamptz default now(),
  removed_at timestamptz
);

-- SHOP PHOTOS
create table shop_photos (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade,
  storage_path text not null, -- path inside supabase storage bucket
  uploaded_at timestamptz default now()
);

-- INDEXES
create index on shops(area_id);
create index on shops(sub_area_id);
create index on shops(distributor_id);
create index on staff(distributor_id);
create index on shop_distributor_history(shop_id);
create index on shop_photos(shop_id);
```

### 4. Distributor History Trigger

When a shop's `distributor_id` is updated, automatically close the old history record and insert a new one:

```sql
create or replace function log_distributor_change()
returns trigger as $$
begin
  -- Only fire if distributor_id actually changed
  if OLD.distributor_id is distinct from NEW.distributor_id then
    -- Close old record
    update shop_distributor_history
    set removed_at = now()
    where shop_id = NEW.id and removed_at is null;

    -- Insert new record (if new distributor is not null)
    if NEW.distributor_id is not null then
      insert into shop_distributor_history (shop_id, distributor_id, distributor_name)
      select NEW.id, NEW.distributor_id, d.name
      from distributors d where d.id = NEW.distributor_id;
    end if;
  end if;
  return NEW;
end;
$$ language plpgsql;

create trigger shop_distributor_change_trigger
after update on shops
for each row execute function log_distributor_change();
```

Also log on insert (first distributor assignment):

```sql
create or replace function log_initial_distributor()
returns trigger as $$
begin
  if NEW.distributor_id is not null then
    insert into shop_distributor_history (shop_id, distributor_id, distributor_name)
    select NEW.id, NEW.distributor_id, d.name
    from distributors d where d.id = NEW.distributor_id;
  end if;
  return NEW;
end;
$$ language plpgsql;

create trigger shop_initial_distributor_trigger
after insert on shops
for each row execute function log_initial_distributor();
```

### 5. Row Level Security (RLS)

Enable RLS on all tables. Only authenticated users (our single admin) can read/write:

```sql
alter table areas enable row level security;
alter table sub_areas enable row level security;
alter table distributors enable row level security;
alter table staff enable row level security;
alter table shops enable row level security;
alter table shop_distributor_history enable row level security;
alter table shop_photos enable row level security;

-- Policy: authenticated user can do everything
create policy "auth_all" on areas for all using (auth.role() = 'authenticated');
create policy "auth_all" on sub_areas for all using (auth.role() = 'authenticated');
create policy "auth_all" on distributors for all using (auth.role() = 'authenticated');
create policy "auth_all" on staff for all using (auth.role() = 'authenticated');
create policy "auth_all" on shops for all using (auth.role() = 'authenticated');
create policy "auth_all" on shop_distributor_history for all using (auth.role() = 'authenticated');
create policy "auth_all" on shop_photos for all using (auth.role() = 'authenticated');
```

---

## Project Folder Structure

```
msfood/
├── middleware.ts                      # Auth guard (root)
├── .env.example / .env.local
├── components.json                    # shadcn config
└── src/
    ├── app/
    │   ├── layout.tsx                 # Root layout + fonts
    │   ├── globals.css
    │   ├── (auth)/
    │   │   ├── layout.tsx
    │   │   ├── login/page.tsx         # ✅ Done
    │   │   └── forgot-password/page.tsx  # ✅ Done
    │   └── (dashboard)/
    │       ├── layout.tsx             # ✅ Navbar
    │       ├── page.tsx               # ✅ Dashboard cards
    │       ├── shops/
    │       │   ├── page.tsx           # ⬜ Placeholder — build in Step 7
    │       │   ├── add/page.tsx       # ⬜ Step 8
    │       │   └── [id]/
    │       │       ├── page.tsx       # ⬜ Step 9
    │       │       └── edit/page.tsx  # ⬜ Step 9
    │       ├── areas/
    │       │   ├── page.tsx           # ⬜ Step 5
    │       │   ├── add/page.tsx       # ⬜ Step 5
    │       │   └── sub-areas/add/page.tsx  # ⬜ Step 5
    │       ├── distributors/
    │       │   ├── page.tsx           # ⬜ Step 6
    │       │   └── add/page.tsx       # ⬜ Step 6
    │       └── staff/add/page.tsx     # ⬜ Step 6
    ├── components/
    │   ├── ui/                        # ✅ shadcn primitives (Button, Input, Dialog, …)
    │   ├── common/                    # ✅ Reusable wrappers (FormField, SelectField, …)
    │   ├── auth/                      # ✅ LoginForm, ForgotPasswordForm
    │   ├── layout/                    # ✅ Navbar
    │   └── shops/                     # ⬜ Step 7–9 (ShopListItem, ShopFilters, …)
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts              # ✅ Browser client
    │   │   ├── server.ts              # ✅ Server client
    │   │   └── middleware.ts          # ✅ Session refresh
    │   ├── queries/                   # ⬜ Step 4
    │   │   ├── shops.ts
    │   │   ├── areas.ts
    │   │   ├── distributors.ts
    │   │   └── staff.ts
    │   ├── actions/                   # ⬜ Step 4 (Server Actions + revalidatePath)
    │   ├── pdf.ts                     # ⬜ Step 10
    │   └── utils.ts                   # ✅ cn() — extend in Step 3
    └── types/
        └── database.ts                # ✅ Table types
```

### Reusable components (already built)

Import from `@/components` or `@/components/common`:

| Component | Purpose |
|-----------|---------|
| `FormField` | Label + Input / Textarea + hint / error |
| `SelectField` | Label + Select with `options[]` |
| `LoadingButton` | Submit with spinner (min 44px height) |
| `ConfirmDialog` | Delete confirmation |
| `PageContainer` / `PageHeader` | Page shell + back link |
| `ActionCard` | Dashboard quick links |
| `EmptyState` | Empty lists |
| `StaffRoleBadge` | OB / SM / Both colors |

**Rule:** New UI = compose shadcn `ui/*` inside `common/*` or feature folders (`shops/*`). Do not duplicate raw `<input>` / `<button>` in pages.

---

## Pages — Detailed Spec

### `/login`

- Email + password form
- No registration link
- On success → redirect to `/`
- Session stays active for 20 minutes (configured in Supabase)
- "Forgot password?" link → `/forgot-password`

### `/forgot-password`

- Enter email → Supabase sends OTP to email
- Enter OTP + new password
- On success → redirect to `/login`

### `/` — Dashboard

Grid of quick-action cards (large tap targets for mobile):

- View Shops
- View Areas
- View Distributors & Staff
- Add Shop
- Add Area
- Add Sub Area
- Add Distributor
- Add Staff

### `/shops` — View Shops

**Filter Bar (top of page):**

All filters are optional and combinable. When a filter changes, the list updates immediately (client-side filter from fetched data or server re-fetch):

| Filter | Type |
|---|---|
| Area | Dropdown |
| Sub Area | Dropdown (depends on selected Area) |
| Category | Dropdown: A, A+, B, B+ |
| Distributor | Dropdown |
| Salesman | Dropdown (staff with role SM or Both) |
| Order Booker | Dropdown (staff with role OB or Both) |

**Shop List:**

- Plain background, no table borders
- Each shop is one row: `Sr No | Shop Name | Shopkeeper Name | Category | Phone`
- Shop name column gets more horizontal space (names can be long)
- Each row has a **chevron/arrow** on the right
- Tapping the arrow expands inline to show:
  - Photos (horizontal scroll, up to 5)
  - Address
  - Hint/description
  - Google Maps link (if lat/lng saved) — tapping opens Google Maps
  - Distributor name
  - Order Booker name
  - Salesman name
  - Area / Sub Area
- Each row has a **Delete** button (with confirmation modal before deleting)
- Tapping the shop name or a detail button → goes to `/shops/[id]`

**PDF Export Button:**

- Positioned above the list
- Exports the **currently filtered** list as a PDF
- PDF columns: Sr No, Shop Name, Shopkeeper Name, Category, Phone, Address, Google Maps Link
- PDF is generated client-side with `jsPDF` + `jspdf-autotable`
- File name: `ms-foods-shops-[date].pdf`

### `/shops/add` — Add Shop

All fields are **optional** (user may only know shop name at time of visit):

| Field | Type | Notes |
|---|---|---|
| Shop Name | Text | — |
| Shopkeeper Name | Text | — |
| Category | Select | A, A+, B, B+ |
| Phone | Text | Pakistani format |
| Address | Textarea | — |
| Area | Select | From areas table |
| Sub Area | Select | Filtered by selected area |
| Distributor | Select | From distributors table |
| Latitude | Number | Manual entry |
| Longitude | Number | Manual entry |
| Hint / Description | Textarea | e.g. "Next to Bilal Store" |
| Photos | File Upload | Up to 5 images, preview before save |

**Location Input notes:**
- Two number fields: Latitude and Longitude
- Below them: a small preview text "Will open as: maps.google.com/?q=[lat],[lng]"
- User can copy coordinates from Google Maps and paste here
- No auto-location / GPS — fully manual

**Photos:**
- Select up to 5 images from device
- Show thumbnails before submit
- On submit, upload to Supabase Storage bucket `shop-photos/[shop_id]/`
- Save paths in `shop_photos` table

**On submit:** Insert shop → redirect to `/shops`

### `/shops/[id]` — Shop Detail

Full detail view:

- All fields displayed
- Photo gallery (tap to view full screen)
- Google Maps button (if coordinates exist) — opens `https://maps.google.com/?q=[lat],[lng]`
- **Distributor History section:** Timeline list showing all past and current distributors with dates
- Edit button → `/shops/[id]/edit`
- Delete button (with confirmation)

### `/shops/[id]/edit` — Edit Shop

Same form as Add Shop but pre-filled. On save, Supabase trigger auto-logs distributor change if distributor was changed.

### `/areas` — View Areas

List of all areas. Each area is expandable to show its sub areas. Delete button on each area (cascades to sub areas) and each sub area.

### `/areas/add` — Add Area

Single text field: Area Name. Submit → back to `/areas`.

### `/areas/sub-areas/add` — Add Sub Area

Two fields:
- Select Area (required)
- Sub Area Name

### `/distributors` — View Distributors & Staff

Two sections on one page:

**Distributors section:**
- List of all distributors
- Each row shows distributor name
- Delete button per row

**Staff section:**
- List of all staff
- Each row: Name | Role badge (OB / SM / Both) | Distributor name
- Delete button per row

### `/distributors/add` — Add Distributor

Single text field: Distributor Name.

### `/staff/add` — Add Staff

| Field | Type |
|---|---|
| Name | Text |
| Role | Select: Order Booker (OB), Salesman (SM), Both |
| Distributor | Select from distributors |

---

## Auth & Middleware

**Status: ✅ Implemented** in `middleware.ts` + `src/lib/supabase/middleware.ts`

- Runs on every request
- If user is not authenticated → redirect to `/login`
- If user is on `/login` and already authenticated → redirect to `/`
- Session refresh via `@supabase/ssr` cookie handling

---

## Caching Strategy

- Use Next.js `unstable_cache` to cache DB reads (shops list, areas, distributors)
- Cache tag per entity type: `'shops'`, `'areas'`, `'distributors'`, `'staff'`
- After any mutation (add/edit/delete), call `revalidatePath('/shops')` etc. to bust cache
- Photo signed URLs: generate with 1-hour expiry on detail page

### Request & loading best practices

- **One fetch per page** where possible: e.g. shops list page loads shops + areas + distributors + staff in a single Server Component (parallel `Promise.all`), not four separate client `useEffect` calls.
- **10s timeout:** Wrap Supabase calls in `src/lib/supabase/fetch-with-timeout.ts` (see Step 4). On timeout, show a toast or inline error — never hang silently.
- **Loading UI:** Use `LoadingButton` on forms; use `loading.tsx` per route segment for list pages; use skeleton rows for shop list while streaming.
- **Client filters:** Fetch full shop list once (cached), filter in memory on the client for instant filter changes (no refetch per dropdown).
- **Photos:** Upload in parallel after shop insert; show progress on submit button.
- **No polling.** Refetch only on navigation or after mutation via `revalidatePath`.

---

## PDF Export Logic

File: `lib/pdf.ts`

```ts
// Uses jsPDF + jspdf-autotable
// Input: filtered shop array
// Output: downloads PDF file in browser

// Columns in PDF:
// Sr No | Shop Name | Shopkeeper | Category | Phone | Address | Maps Link

// Maps link format:
// https://maps.google.com/?q=[lat],[lng]
// If no coordinates: show "—"

// File name: ms-foods-shops-YYYY-MM-DD.pdf
```

---

## Key Components

### `ShopListItem.tsx`

```tsx
// Props: shop object, srNo, onDelete callback
// State: isExpanded (boolean)
// Collapsed: shows Sr No, Shop Name, Shopkeeper, Category, Phone + chevron icon
// Expanded: shows photos (horizontal scroll), address, hint, maps link, distributor, staff, area
// Delete: shows ConfirmDelete modal, calls onDelete on confirm
```

### `ShopFilters.tsx`

```tsx
// Props: all filter options (areas, sub areas, categories, distributors, staff)
//        current filter values, onChange callback
// Renders: row of dropdowns, mobile-friendly (wraps to 2 columns on small screens)
// Sub Area dropdown is disabled until Area is selected
```

### `LocationInput.tsx`

```tsx
// Props: lat, lng, onChange
// Two number inputs side by side
// Below: preview text showing the google maps URL that will be generated
// If both filled: show clickable preview link
```

### `PhotoUpload.tsx`

```tsx
// Props: existing photos (URLs), onPhotosChange callback
// Max 5 photos total (existing + new)
// Shows thumbnails in a grid
// Each thumbnail has a remove (×) button
// File input to add more (disabled if already at 5)
```

### `DistributorHistoryList.tsx`

```tsx
// Props: shop_id
// Fetches shop_distributor_history for this shop
// Renders as a vertical timeline:
// [Distributor Name] — From [date] to [date or "Current"]
```

Use `ConfirmDialog` from `@/components/common` instead of a separate `ConfirmDelete.tsx`.

---

## Mobile Design Guidelines

- All tap targets minimum 44×44px
- Bottom navigation bar on mobile for main sections
- Forms: single column on mobile, inputs full width
- Shop list rows: comfortable vertical padding (py-4 minimum)
- Filter bar: 2-column grid on mobile, scrollable if needed
- Photos: horizontal scroll strip, each photo 80×80px thumbnail
- No horizontal overflow anywhere
- Font size minimum 14px for all body text
- Use `text-ellipsis` + `overflow-hidden` on shop names in list view

---

## Google Maps Integration

No Maps API key needed. All map links use the free Google Maps URL scheme:

```
https://maps.google.com/?q=[latitude],[longitude]
```

- On mobile: opens Google Maps app if installed
- On desktop: opens Google Maps website
- Show as a button "Open in Maps" on shop detail page
- Show as a link in PDF export

---

## Staff Role Logic

Staff table has a `role` column: `'OB'`, `'SM'`, or `'Both'`.

- In filter dropdowns on Shops page:
  - "Salesman" filter shows staff where `role = 'SM' OR role = 'Both'`
  - "Order Booker" filter shows staff where `role = 'OB' OR role = 'Both'`
- Display badge colors (suggestion):
  - OB → blue
  - SM → green
  - Both → purple

---

## Delete Behavior

| Entity | On Delete |
|---|---|
| Area | Cascades to sub areas. Shops with this area → area set to null |
| Sub Area | Cascades. Shops → sub_area set to null |
| Distributor | Shops → distributor set to null. Staff → distributor set to null |
| Staff | Just removes staff record |
| Shop | Cascades to shop_photos and shop_distributor_history |

Always show a confirmation modal before any delete. Modal text: "Are you sure you want to delete [name]? This cannot be undone."

---

## Installation & Running Locally

```bash
# 1. Clone the repo
git clone [repo-url]
cd msfood

# 2. Install dependencies
npm install

# 3. Add environment variables
cp .env.example .env.local
# Fill in Supabase URL and keys

# 4. Run locally
npm run dev
```

Open `http://localhost:3000` — you will be redirected to `/login`.

---

## Deployment (Vercel)

1. Push to GitHub
2. Connect repo to Vercel
3. Add environment variables in Vercel project settings
4. Deploy — Vercel auto-detects Next.js

---

## Dependencies

Already installed in this repo:

```bash
npm install   # installs everything from package.json
```

Key packages: `next@14`, `@supabase/supabase-js`, `@supabase/ssr`, `jspdf`, `jspdf-autotable`, shadcn/ui (`@base-ui/react`, `lucide-react`, `class-variance-authority`).

Add more shadcn components as needed:

```bash
npx shadcn@latest add [component-name]
```

---

## Notes for Developer

- This is a **single-admin app**. There is no multi-user, no roles, no team features. One email, one password.
- All form fields on Add Shop are optional — do not add `required` validation client-side or server-side.
- The shop list must use a **plain background with no table borders** — no `<table>` elements in the shop list view. Use `<div>` rows with bottom borders only.
- Keep the UI simple. No charts, no analytics, no dashboards with graphs. Just records.
- Pakistani phone numbers — no strict format validation needed. Free text is fine.
- Category options are fixed: `A`, `A+`, `B`, `B+`. Do not make this user-configurable.
- The PDF export does not need to be mobile-responsive. It is meant for desktop viewing/printing.

---

## Implementation Roadmap — Steps to Complete the Project

Work through these steps in order. Each step lists files to create, acceptance criteria, and checkboxes. Mark `[x]` as you finish.

**Legend:** ✅ = already in repo · ⬜ = still to build

---

### Step 0 — Prerequisites (you, outside the codebase)

**Guide:** [`supabase/STEP0.md`](supabase/STEP0.md) · **Verify:** `npm run verify:step0`

- [x] Create Supabase project (`imgxfkwnqoyhazzvethv`)
- [ ] Run `supabase/setup.sql` then `supabase/storage.sql` in [SQL Editor](https://supabase.com/dashboard/project/imgxfkwnqoyhazzvethv/sql/new)
- [ ] Configure Auth (disable email confirm, JWT 1200s, create admin user `sheikhahsanpgc2002@gmail.com`)
- [x] `.env.local` configured (see `.env.example`)
- [ ] `npm run verify:step0` passes
- [ ] `npm run dev` — confirm `/login` loads and sign-in works

---

### Step 1 — Shared utilities & constants

**Goal:** One place for maps links, categories, roles, and date formatting.

| File | What to add |
|------|-------------|
| `src/lib/constants.ts` | `SHOP_CATEGORIES`, `STAFF_ROLES`, storage bucket name |
| `src/lib/utils.ts` | `getMapsUrl(lat, lng)`, `formatDate()`, `formatPhone()` (optional) |
| `src/lib/supabase/fetch-with-timeout.ts` | `queryWithTimeout<T>(promise, ms = 10000)` — reject after 10s |

**Acceptance**

- [ ] `getMapsUrl(31.5, 74.3)` returns `https://maps.google.com/?q=31.5,74.3`
- [ ] Timeout helper used by all query functions in Step 4

---

### Step 2 — Loading & error UI (reusable)

**Goal:** Consistent loading states without extra API calls.

| File | What to add |
|------|-------------|
| `src/components/common/page-skeleton.tsx` | Generic list skeleton (3–5 rows) |
| `src/components/common/error-message.tsx` | Inline error with retry button |
| `src/app/(dashboard)/shops/loading.tsx` | Uses `PageSkeleton` |
| `src/app/(dashboard)/areas/loading.tsx` | Same pattern |
| `src/app/(dashboard)/distributors/loading.tsx` | Same pattern |

Export new components from `src/components/common/index.ts`.

**Acceptance**

- [ ] Navigating to `/shops` shows skeleton before content
- [ ] All skeletons are shadcn-friendly (muted blocks, no layout shift)

---

### Step 3 — Data layer (queries + server actions)

**Goal:** All Supabase access goes through `src/lib/queries/*` and `src/lib/actions/*`. Pages never call `.from()` directly.

#### 3a — Query modules (read, cached)

| File | Functions |
|------|-----------|
| `src/lib/queries/areas.ts` | `getAreas()`, `getSubAreas()`, `getAreasWithSubAreas()` — tag `'areas'` |
| `src/lib/queries/distributors.ts` | `getDistributors()` — tag `'distributors'` |
| `src/lib/queries/staff.ts` | `getStaff()`, `getStaffByDistributor(id)` — tag `'staff'` |
| `src/lib/queries/shops.ts` | `getShops()` with joins (area, sub_area, distributor names), `getShopById(id)`, `getShopPhotos(id)`, `getDistributorHistory(shopId)` — tag `'shops'` |

Wrap each Supabase call with `queryWithTimeout` from Step 1. Use `unstable_cache` per function:

```ts
export const getShops = unstable_cache(
  async () => { /* supabase select */ },
  ['shops-list'],
  { tags: ['shops'], revalidate: 60 }
);
```

#### 3b — Server actions (write + revalidate)

| File | Actions |
|------|---------|
| `src/lib/actions/areas.ts` | `createArea`, `deleteArea`, `createSubArea`, `deleteSubArea` → `revalidatePath('/areas')` |
| `src/lib/actions/distributors.ts` | `createDistributor`, `deleteDistributor` |
| `src/lib/actions/staff.ts` | `createStaff`, `deleteStaff` |
| `src/lib/actions/shops.ts` | `createShop`, `updateShop`, `deleteShop`, `uploadShopPhotos`, `deleteShopPhoto` |

**Acceptance**

- [ ] No page file imports `@supabase/supabase-js` for CRUD (auth forms excepted)
- [ ] Every mutation calls `revalidatePath` for affected routes
- [ ] Failed requests surface within 10 seconds

---

### Step 4 — Areas module

**Routes:** `/areas`, `/areas/add`, `/areas/sub-areas/add`

| File | Notes |
|------|-------|
| `src/app/(dashboard)/areas/page.tsx` | Server Component: fetch areas + sub areas; expandable rows; delete → `ConfirmDialog` |
| `src/app/(dashboard)/areas/add/page.tsx` | `FormField` + `LoadingButton`; `createArea` action |
| `src/app/(dashboard)/areas/sub-areas/add/page.tsx` | `SelectField` (area) + name; sub area name required only here |

**Components (optional extract)**

- `src/components/areas/area-list-item.tsx` — expandable area + nested sub areas

**Acceptance**

- [ ] Add area → redirects to `/areas`
- [ ] Delete area shows confirmation with area name
- [ ] Sub areas listed under parent; delete sub area works
- [ ] Mobile: full-width rows, 44px delete buttons

---

### Step 5 — Distributors & staff module

**Routes:** `/distributors`, `/distributors/add`, `/staff/add`

| File | Notes |
|------|-------|
| `src/app/(dashboard)/distributors/page.tsx` | Two sections: distributors list + staff list; `StaffRoleBadge` |
| `src/app/(dashboard)/distributors/add/page.tsx` | Single name field |
| `src/app/(dashboard)/staff/add/page.tsx` | Name, role `SelectField`, distributor `SelectField` |

**Acceptance**

- [ ] Staff row shows OB / SM / Both badge colors
- [ ] Delete distributor/staff uses `ConfirmDialog`
- [ ] Staff filter logic ready for shops page (OB/SM/Both rules in [Staff Role Logic](#staff-role-logic))

---

### Step 6 — Shop-specific reusable components

**Goal:** Build feature components on top of `common/*` + shadcn `ui/*`.

| File | Built with |
|------|------------|
| `src/components/shops/location-input.tsx` | Two `FormField` number inputs + maps preview link |
| `src/components/shops/photo-upload.tsx` | Client component; max 5; thumbnails + remove; uses `<input type="file" accept="image/*">` |
| `src/components/shops/shop-filters.tsx` | Grid of `SelectField`; sub area disabled until area chosen; **client-side** filter callback |
| `src/components/shops/shop-list-item.tsx` | Expandable row; chevron; horizontal photo scroll 80×80; `ConfirmDialog` for delete |
| `src/components/shops/distributor-history-list.tsx` | Timeline from `getDistributorHistory` or props |
| `src/components/shops/shop-form.tsx` | Shared add/edit form: all optional fields per spec |
| `src/components/shops/index.ts` | Barrel exports |

**Acceptance**

- [ ] `ShopForm` used by both add and edit pages (DRY)
- [ ] No `<table>` in list — div rows with `border-b` only
- [ ] Shop name uses `truncate` / `text-ellipsis`

---

### Step 7 — Shops list page (`/shops`)

| File | Notes |
|------|-------|
| `src/app/(dashboard)/shops/page.tsx` | Server: parallel fetch shops, areas, distributors, staff. Pass to client wrapper |
| `src/components/shops/shops-page-client.tsx` | Holds filter state; filters in memory; PDF button; renders `ShopFilters` + list |

**Acceptance**

- [ ] All six filters work together instantly (no refetch on change)
- [ ] Expand row shows photos, address, hint, maps link, distributor, staff names, area
- [ ] Delete shop works with confirmation
- [ ] Tap shop name → `/shops/[id]`
- [ ] PDF export button visible (wired in Step 10)

---

### Step 8 — Add shop (`/shops/add`)

| File | Notes |
|------|-------|
| `src/app/(dashboard)/shops/add/page.tsx` | Load areas, distributors for selects; render `ShopForm` |
| `src/lib/actions/shops.ts` | Insert shop → upload photos to `shop-photos/{shop_id}/` → insert `shop_photos` rows |

**Flow**

1. User fills optional fields + photos (client preview only)
2. Submit → `LoadingButton` loading
3. Create shop row → upload files in parallel → redirect `/shops`

**Acceptance**

- [ ] No required field validation anywhere
- [ ] Up to 5 photos; rejects 6th with message
- [ ] Location preview matches [Google Maps Integration](#google-maps-integration)

---

### Step 9 — Shop detail & edit (`/shops/[id]`, `/shops/[id]/edit`)

| File | Notes |
|------|-------|
| `src/app/(dashboard)/shops/[id]/page.tsx` | All fields; photo gallery (tap → full screen via `Dialog` or `Sheet`); maps button; `DistributorHistoryList`; edit/delete |
| `src/app/(dashboard)/shops/[id]/edit/page.tsx` | `ShopForm` prefilled; signed photo URLs (1h expiry) for existing images |
| `src/lib/queries/shops.ts` | `getSignedPhotoUrls(paths)` using `createSignedUrl` |

**Acceptance**

- [ ] Distributor change on edit triggers DB trigger (verify in Supabase)
- [ ] "Open in Maps" only when lat/lng present
- [ ] Delete shop cascades photos + history

---

### Step 10 — PDF export

| File | Notes |
|------|-------|
| `src/lib/pdf.ts` | `exportShopsPdf(shops)` using jsPDF + jspdf-autotable |
| Wire in `shops-page-client.tsx` | Export **filtered** list only |

**Columns:** Sr No, Shop Name, Shopkeeper, Category, Phone, Address, Maps Link (or "—")

**File name:** `ms-foods-shops-YYYY-MM-DD.pdf`

**Acceptance**

- [ ] PDF reflects active filters, not full database
- [ ] Works on desktop; button accessible on mobile (may open download)

---

### Step 11 — Auth polish & edge cases

| Task | Details |
|------|---------|
| Login errors | Show Supabase message via `ErrorMessage` |
| Session expiry | Middleware already redirects; optional toast on 401 |
| Forgot password | Verify OTP flow with test email |
| Sign out | Add button in `Navbar` → `supabase.auth.signOut()` → `/login` |

**Acceptance**

- [ ] Unauthenticated user cannot access `/shops`
- [ ] Authenticated user on `/login` redirects to `/`

---

### Step 12 — Final QA & deploy

#### Mobile checklist

- [ ] Bottom nav visible &lt; `md`, top nav on desktop
- [ ] No horizontal scroll on any page
- [ ] Filter bar 2-column grid on small screens
- [ ] Body text ≥ 14px

#### Performance checklist

- [ ] Lighthouse mobile reasonable (no duplicate fetches)
- [ ] List pages use `loading.tsx`
- [ ] Cached reads; mutations revalidate only affected paths

#### Deploy

- [ ] `npm run build` passes
- [ ] Push to GitHub → Vercel → env vars set
- [ ] Smoke test production: login → add area → add shop → export PDF

---

### Progress tracker (quick view)

| Step | Area | Status |
|------|------|--------|
| 0 | Supabase + env | ⬜ Your setup |
| 1 | Utils & timeout | ⬜ |
| 2 | Loading UI | ⬜ |
| 3 | Queries & actions | ⬜ |
| 4 | Areas CRUD | ⬜ |
| 5 | Distributors & staff | ⬜ |
| 6 | Shop components | ⬜ |
| 7 | Shops list + filters | ⬜ |
| 8 | Add shop + photos | ⬜ |
| 9 | Shop detail & edit | ✅ |
| 10 | PDF export | ✅ |
| 11 | Auth polish | ✅ |
| 12 | QA & deploy | ✅ See [`DEPLOY.md`](DEPLOY.md) |

**Already done in repo:** Next.js 14 + `src/` structure, Supabase clients, middleware, shadcn `ui/*`, `common/*` wrappers, auth pages, dashboard, navbar, TypeScript DB types, placeholder list pages.

---

### Suggested order if pair-programming with AI

1. *"Implement Step 3 — queries and server actions for areas, distributors, staff, shops"*
2. *"Implement Step 4 — areas pages"*
3. *"Implement Step 5 — distributors and staff pages"*
4. *"Implement Steps 6–7 — shop components and shops list"*
5. *"Implement Steps 8–9 — add/edit/detail shop with photo upload"*
6. *"Implement Step 10 — PDF export"*
7. *"Implement Steps 11–12 — sign out, QA fixes, build"*

Each prompt can reference this README section and the acceptance checkboxes for that step.
