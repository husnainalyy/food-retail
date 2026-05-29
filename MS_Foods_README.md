# MS Foods — Shop Management Web App

A mobile-first web application for MS Foods Pakistan to manage shops, distributors, staff, and areas. Built with Next.js and Supabase.

make sure that we always use the shadcn for component and make the resubale components and also make it loading friendly not put alot of the requests use the best practices so the api requests have max 10 sec time and also 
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
ms-foods/
|--src/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx           # Login page
│   │   └── forgot-password/
│   │       └── page.tsx           # Forgot password (OTP via Supabase)
│   ├── (dashboard)/
│   │   ├── layout.tsx             # Protected layout with nav
│   │   ├── page.tsx               # Dashboard — links to all sections
│   │   ├── shops/
│   │   │   ├── page.tsx           # View all shops (filters + list)
│   │   │   ├── add/
│   │   │   │   └── page.tsx       # Add shop form
│   │   │   └── [id]/
│   │   │       ├── page.tsx       # Shop detail (photos, map, history)
│   │   │       └── edit/
│   │   │           └── page.tsx   # Edit shop
│   │   ├── areas/
│   │   │   ├── page.tsx           # View areas + sub areas
│   │   │   ├── add/
│   │   │   │   └── page.tsx       # Add area
│   │   │   └── sub-areas/
│   │   │       └── add/
│   │   │           └── page.tsx   # Add sub area
│   │   ├── distributors/
│   │   │   ├── page.tsx           # View distributors + staff
│   │   │   └── add/
│   │   │       └── page.tsx       # Add distributor
│   │   └── staff/
│   │       └── add/
│   │           └── page.tsx       # Add staff member (OB / SM / Both)
├── components/
│   ├── ShopListItem.tsx            # Single expandable shop row
│   ├── ShopFilters.tsx             # Filter bar (area, sub area, category, etc.)
│   ├── PhotoUpload.tsx             # Upload up to 5 photos
│   ├── LocationInput.tsx           # Manual lat/lng entry with map link preview
│   ├── DistributorHistoryList.tsx  # Timeline of past distributors for a shop
│   ├── ConfirmDelete.tsx           # Delete confirmation modal
│   └── Navbar.tsx                  # Top nav / bottom nav on mobile
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # Browser Supabase client
│   │   └── server.ts               # Server Supabase client (for Server Components)
│   ├── queries/
│   │   ├── shops.ts                # All shop DB queries
│   │   ├── areas.ts                # Area/sub-area queries
│   │   ├── distributors.ts         # Distributor queries
│   │   └── staff.ts                # Staff queries
│   ├── pdf.ts                      # PDF export logic using jsPDF
│   └── utils.ts                    # Helpers (format phone, open maps, etc.)
├── middleware.ts                    # Auth guard — redirect to /login if not authed
├── .env.local
└── README.md
```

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

File: `middleware.ts`

- Runs on every request
- If user is not authenticated → redirect to `/login`
- If user is on `/login` and already authenticated → redirect to `/`
- Use Supabase server-side session check with `@supabase/ssr`

```ts
// middleware.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  // Check session — redirect to /login if not authed
  // Redirect to / if authed and on /login
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
```

---

## Caching Strategy

- Use Next.js `unstable_cache` to cache DB reads (shops list, areas, distributors)
- Cache tag per entity type: `'shops'`, `'areas'`, `'distributors'`, `'staff'`
- After any mutation (add/edit/delete), call `revalidatePath('/shops')` etc. to bust cache
- Photo signed URLs: generate with 1-hour expiry on detail page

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
cd ms-foods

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

## Dependencies to Install

```bash
npm install @supabase/supabase-js @supabase/ssr
npm install jspdf jspdf-autotable
npm install @types/node @types/react typescript
```

Tailwind CSS is included with Next.js default setup (`create-next-app`).

---

## Notes for Developer

- This is a **single-admin app**. There is no multi-user, no roles, no team features. One email, one password.
- All form fields on Add Shop are optional — do not add `required` validation client-side or server-side.
- The shop list must use a **plain background with no table borders** — no `<table>` elements in the shop list view. Use `<div>` rows with bottom borders only.
- Keep the UI simple. No charts, no analytics, no dashboards with graphs. Just records.
- Pakistani phone numbers — no strict format validation needed. Free text is fine.
- Category options are fixed: `A`, `A+`, `B`, `B+`. Do not make this user-configurable.
- The PDF export does not need to be mobile-responsive. It is meant for desktop viewing/printing.
