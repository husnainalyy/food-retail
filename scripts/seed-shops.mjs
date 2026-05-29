/**
 * Seed retail shops with varied profiles and per-shop OB/SM assignments.
 *
 * Usage:
 *   node scripts/seed-shops.mjs           # add seed data (keeps existing rows)
 *   node scripts/seed-shops.mjs --fresh   # delete ALL shops & related rows, then seed
 *   node scripts/seed-shops.mjs --dry-run
 *
 * Prerequisites (run first if tables are empty):
 *   npm run seed:team
 *   npm run seed:areas
 *
 * Requires .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Run supabase/shop-staff.sql first if shop_staff table is missing.
 */
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "./lib/load-env.mjs";

const args = new Set(process.argv.slice(2));
const FRESH = args.has("--fresh");
const DRY_RUN = args.has("--dry-run");

const SHOP_PHOTOS_BUCKET = "shop-photos";

/**
 * Sample JPEGs in your Supabase shop-photos bucket (from an existing shop upload).
 * Seed copies these into each new shop folder — paths must exist in storage.
 */
const SEED_PHOTO_SOURCE_PATHS = [
  "91a085cc-7643-4abc-a9b5-a962008e8688/b62b5bf6-6d0d-4f7f-a819-8ecc7672b185.jpeg",
  "91a085cc-7643-4abc-a9b5-a962008e8688/1cee994a-3cac-43e3-8294-0935c1427125.jpeg",
  "91a085cc-7643-4abc-a9b5-a962008e8688/0a2ce946-e5e8-4e25-8fe1-9b0325b2f2ab.jpeg",
  "91a085cc-7643-4abc-a9b5-a962008e8688/5210c94b-48a3-4139-b67e-e1647ed00055.jpeg",
  "91a085cc-7643-4abc-a9b5-a962008e8688/7718a143-7191-479d-8ef9-bc1ed32376e7.jpeg",
];

const CATEGORIES = ["A", "A+", "B", "B+"];

/** Approximate city centres for seed GPS */
const CITY_COORDS = {
  Lahore: { lat: 31.5204, lng: 74.3587 },
  Karachi: { lat: 24.8607, lng: 67.0011 },
  Islamabad: { lat: 33.6844, lng: 73.0479 },
  Faisalabad: { lat: 31.4504, lng: 73.135 },
  Multan: { lat: 30.1575, lng: 71.5249 },
  Rawalpindi: { lat: 33.5651, lng: 73.0169 },
  Peshawar: { lat: 34.0151, lng: 71.5249 },
  Quetta: { lat: 30.1798, lng: 66.975 },
  Hyderabad: { lat: 25.396, lng: 68.3578 },
  Sialkot: { lat: 32.4945, lng: 74.5229 },
};

const SHOPKEEPERS = [
  "Muhammad Akram",
  "Abdul Rehman",
  "Tariq Mehmood",
  "Naveed Iqbal",
  "Shahid Hussain",
  "Rizwan Ahmed",
  "Khalid Mahmood",
  "Asif Ali",
  "Javed Khan",
  "Sajid Mirza",
  "Imran Butt",
  "Faisal Qureshi",
  "Noman Sheikh",
  "Waseem Haider",
  "Babar Gill",
];

const STORE_NAMES = [
  "Akram Kiryana",
  "Al-Madina Store",
  "Bismillah Mart",
  "Capital General Store",
  "City Point Shop",
  "Family Super Store",
  "Gulf Traders",
  "Hassan Brothers Mart",
  "Imperial Cash & Carry",
  "Jinnah Store",
  "Karachi Corner Shop",
  "Lahore Prime Mart",
  "Metro Mini Mart",
  "National Store",
  "Pak Cash & Carry",
  "Qadri General Store",
  "Royal Mart",
  "Safa Store",
  "United Traders",
  "Zeeshan Kiryana",
  "Al-Fatah Outlet",
  "Delta Mini Mart",
  "Eastern Line Store",
  "FastMove Shop",
  "Gulberg Corner Store",
  "Hafiz Sons Store",
  "Ideal Mart",
  "Janat Store",
  "Kashmir Road Kiryana",
  "Liberty Market Shop",
  "Model Town Store",
  "New City Mart",
  "Old Town Kiryana",
  "Peoples Colony Store",
];

let nameIdx = 0;
let keeperIdx = 0;

function nextStoreName() {
  const name = STORE_NAMES[nameIdx % STORE_NAMES.length];
  nameIdx += 1;
  return name;
}

function nextKeeper() {
  const name = SHOPKEEPERS[keeperIdx % SHOPKEEPERS.length];
  keeperIdx += 1;
  return name;
}

function isOB(role) {
  return role === "OB" || role === "Both";
}

function isSM(role) {
  return role === "SM" || role === "Both";
}

function offsetCoords(base, n) {
  const d = 0.008 + (n % 7) * 0.003;
  return {
    lat: Number((base.lat + d * ((n % 3) - 1)).toFixed(6)),
    lng: Number((base.lng + d * ((n % 5) - 2) * 0.5).toFixed(6)),
  };
}

function richShop(ctx, n, opts = {}) {
  const city = opts.city ?? ctx.pickCity(n);
  const area = ctx.pickArea(city, n);
  const sub = ctx.pickSubArea(area, n);
  const distId = opts.distributorId ?? ctx.pickDistributorWithStaff(n);
  const coords = CITY_COORDS[city] ?? CITY_COORDS.Lahore;
  const { lat, lng } = offsetCoords(coords, n);

  return {
    name: opts.name ?? nextStoreName(),
    shopkeeper_name: opts.shopkeeper ?? nextKeeper(),
    phone: `03${12 + (n % 4)}${String(5000000 + n * 4829).slice(-7)}`,
    category: opts.category ?? CATEGORIES[n % CATEGORIES.length],
    address: opts.address ?? `Shop ${10 + n}, ${area?.name ?? city} main road`,
    lat: opts.withGps === false ? null : lat,
    lng: opts.withGps === false ? null : lng,
    hint: opts.hint ?? `Near ${sub?.name ?? area?.name ?? city} landmark — gate painted green`,
    area_id: area?.id ?? null,
    sub_area_id: sub?.id ?? null,
    distributor_id: distId,
    is_main_point: opts.isMainPoint ?? false,
    _distId: distId,
    _staff: opts.staff,
  };
}

function minimalShop(ctx, n) {
  const distId = ctx.pickDistributor(n);
  return {
    name: nextStoreName(),
    distributor_id: distId,
    _distId: distId,
    _staff: null,
  };
}

/**
 * Each plan: label + factory returning shop row + optional staff counts
 */
function buildShopPlans() {
  return [
    {
      label: "full profile + 2 OB + 1 SM",
      build: (ctx, n) =>
        richShop(ctx, n, { staff: { ob: 2, sm: 1 }, category: "A", isMainPoint: true }),
    },
    {
      label: "full profile + 1 OB + 2 SM",
      build: (ctx, n) => richShop(ctx, n + 1, { staff: { ob: 1, sm: 2 }, category: "A+" }),
    },
    {
      label: "GPS + 1 OB only",
      build: (ctx, n) =>
        richShop(ctx, n + 2, {
          city: "Karachi",
          staff: { ob: 1, sm: 0 },
          category: "B",
        }),
    },
    {
      label: "GPS + 1 SM only",
      build: (ctx, n) =>
        richShop(ctx, n + 3, {
          city: "Lahore",
          staff: { ob: 0, sm: 1 },
          category: "B+",
        }),
    },
    {
      label: "distributor, no staff assignment",
      build: (ctx, n) => {
        const row = richShop(ctx, n + 4, { withGps: true });
        row._staff = { ob: 0, sm: 0 };
        return row;
      },
    },
    {
      label: "minimal (name + distributor)",
      build: (ctx, n) => minimalShop(ctx, n),
    },
    {
      label: "minimal (name only)",
      build: () => ({ name: nextStoreName(), _distId: null, _staff: null }),
    },
    {
      label: "address + hint, no GPS",
      build: (ctx, n) =>
        richShop(ctx, n + 5, {
          withGps: false,
          staff: { ob: 1, sm: 1 },
          hint: "Ask for chacha at the counter — blue shutter",
        }),
    },
    {
      label: "Islamabad — both roles",
      build: (ctx, n) =>
        richShop(ctx, n + 6, {
          city: "Islamabad",
          staff: { ob: 2, sm: 2 },
          category: "A",
        }),
    },
    {
      label: "Faisalabad — main point",
      build: (ctx, n) =>
        richShop(ctx, n + 7, {
          city: "Faisalabad",
          isMainPoint: true,
          staff: { ob: 1, sm: 0 },
        }),
    },
    {
      label: "Multan — rich, no team",
      build: (ctx, n) => {
        const row = richShop(ctx, n + 8, { city: "Multan", category: "B" });
        row._staff = { ob: 0, sm: 0 };
        return row;
      },
    },
    {
      label: "Rawalpindi — 3 OB",
      build: (ctx, n) =>
        richShop(ctx, n + 9, {
          city: "Rawalpindi",
          staff: { ob: 3, sm: 0 },
          category: "A+",
        }),
    },
    {
      label: "duplicate-style cluster (same distributor)",
      build: (ctx, n) => {
        const distId = ctx.firstDistributorWithStaff();
        return richShop(ctx, n + 10, {
          distributorId: distId,
          staff: { ob: 1, sm: 1 },
          name: "Cluster Mart A",
        });
      },
    },
    {
      label: "cluster shop B (same distributor)",
      build: (ctx, n) => {
        const distId = ctx.firstDistributorWithStaff();
        return richShop(ctx, n + 11, {
          distributorId: distId,
          staff: { ob: 2, sm: 0 },
          name: "Cluster Mart B",
        });
      },
    },
    {
      label: "cluster shop C (same distributor)",
      build: (ctx, n) => {
        const distId = ctx.firstDistributorWithStaff();
        return richShop(ctx, n + 12, {
          distributorId: distId,
          staff: { ob: 0, sm: 2 },
          name: "Cluster Mart C",
        });
      },
    },
    {
      label: "Hyderabad outlet",
      build: (ctx, n) =>
        richShop(ctx, n + 13, {
          city: "Hyderabad",
          staff: { ob: 1, sm: 1 },
        }),
    },
    {
      label: "Peshawar — minimal contact",
      build: (ctx, n) => ({
        name: nextStoreName(),
        shopkeeper_name: nextKeeper(),
        category: "B",
        area_id: ctx.pickArea("Peshawar", n)?.id ?? null,
        distributor_id: ctx.pickDistributorWithStaff(n + 2),
        _distId: ctx.pickDistributorWithStaff(n + 2),
        _staff: { ob: 1, sm: 0 },
      }),
    },
    {
      label: "Quetta — no sub-area",
      build: (ctx, n) => {
        const area = ctx.pickArea("Quetta", n);
        return richShop(ctx, n + 14, {
          city: "Quetta",
          staff: { ob: 0, sm: 1 },
          distributorId: ctx.pickDistributorWithStaff(n + 3),
        });
      },
    },
    {
      label: "Sialkot export row",
      build: (ctx, n) =>
        richShop(ctx, n + 15, {
          city: "Sialkot",
          category: "A",
          staff: { ob: 2, sm: 1 },
          address: "Export zone commercial strip, Sialkot",
        }),
    },
    {
      label: "Karachi Clifton premium",
      build: (ctx, n) =>
        richShop(ctx, n + 16, {
          city: "Karachi",
          category: "A+",
          staff: { ob: 1, sm: 2 },
          isMainPoint: true,
        }),
    },
    {
      label: "Lahore Gulberg corner",
      build: (ctx, n) =>
        richShop(ctx, n + 17, {
          city: "Lahore",
          staff: { ob: 2, sm: 2 },
        }),
    },
    {
      label: "no distributor",
      build: (ctx, n) => ({
        name: nextStoreName(),
        shopkeeper_name: nextKeeper(),
        phone: `03${15 + (n % 3)}${String(6000000 + n).slice(-7)}`,
        category: "B",
        address: "Unassigned territory — pending survey",
        area_id: ctx.pickArea("Lahore", n + 5)?.id ?? null,
        _distId: null,
        _staff: null,
      }),
    },
    {
      label: "phone only + distributor",
      build: (ctx, n) => ({
        name: nextStoreName(),
        phone: `03${16 + (n % 2)}${String(7000000 + n * 3).slice(-7)}`,
        distributor_id: ctx.pickDistributor(n + 1),
        _distId: ctx.pickDistributor(n + 1),
        _staff: null,
      }),
    },
    {
      label: "category A wholesale",
      build: (ctx, n) =>
        richShop(ctx, n + 18, {
          category: "A",
          staff: { ob: 3, sm: 1 },
          name: "Wholesale Hub",
        }),
    },
    {
      label: "category B+ neighbourhood",
      build: (ctx, n) =>
        richShop(ctx, n + 19, {
          category: "B+",
          staff: { ob: 1, sm: 1 },
        }),
    },
  ];
}

const SHOP_PLANS = buildShopPlans();

function buildContext(distributors, areas, staff) {
  const staffByDist = new Map();
  for (const s of staff) {
    if (!s.distributor_id) continue;
    if (!staffByDist.has(s.distributor_id)) staffByDist.set(s.distributor_id, []);
    staffByDist.get(s.distributor_id).push(s);
  }

  const distributorsWithStaff = distributors.filter(
    (d) => (staffByDist.get(d.id) ?? []).length > 0
  );

  const areasByCity = new Map();
  for (const area of areas) {
    const city = area.city ?? "Other";
    if (!areasByCity.has(city)) areasByCity.set(city, []);
    areasByCity.get(city).push(area);
  }

  const cities = Array.from(areasByCity.keys());

  return {
    distributors,
    distributorsWithStaff,
    staffByDist,
    pickCity(n) {
      if (cities.length === 0) return "Lahore";
      return cities[n % cities.length];
    },
    pickArea(city, n) {
      const list = areasByCity.get(city) ?? areas;
      if (!list?.length) return null;
      return list[n % list.length];
    },
    pickSubArea(area, n) {
      if (!area?.sub_areas?.length) return null;
      return area.sub_areas[n % area.sub_areas.length];
    },
    pickDistributor(n) {
      if (!distributors.length) return null;
      return distributors[n % distributors.length].id;
    },
    pickDistributorWithStaff(n) {
      if (!distributorsWithStaff.length) return null;
      return distributorsWithStaff[n % distributorsWithStaff.length].id;
    },
    firstDistributorWithStaff() {
      return distributorsWithStaff[0]?.id ?? null;
    },
    pickStaffIds(distId, { ob = 0, sm = 0 }) {
      if (!distId) return [];
      const list = staffByDist.get(distId) ?? [];
      const obIds = list.filter((s) => isOB(s.role)).slice(0, ob).map((s) => s.id);
      const smIds = list
        .filter((s) => isSM(s.role))
        .filter((s) => !obIds.includes(s.id))
        .slice(0, sm)
        .map((s) => s.id);
      return Array.from(new Set([...obIds, ...smIds]));
    },
  };
}

function shopInsertRow(raw) {
  const {
    _distId: _d,
    _staff: _s,
    _photoCount: _p,
    ...row
  } = raw;
  return row;
}

/** 0, 1, 2, or 4 photos per shop — varied across the seed list */
function pickPhotoCount(shopIndex) {
  const pattern = [1, 2, 4, 0, 1, 4, 2, 0, 2, 1, 4, 0, 1, 2, 0, 4, 1, 2, 0, 1, 4, 2, 0, 2, 1];
  return pattern[shopIndex % pattern.length];
}

function pickPhotoSources(count, shopIndex) {
  const picked = [];
  for (let i = 0; i < count; i++) {
    picked.push(
      SEED_PHOTO_SOURCE_PATHS[(shopIndex + i) % SEED_PHOTO_SOURCE_PATHS.length]
    );
  }
  return picked;
}

async function removeShopStorageObjects(supabase, shopIds) {
  for (const shopId of shopIds) {
    const { data: files, error: listErr } = await supabase.storage
      .from(SHOP_PHOTOS_BUCKET)
      .list(shopId);
    if (listErr) continue;
    if (!files?.length) continue;

    const paths = files.map((f) => `${shopId}/${f.name}`);
    const { error } = await supabase.storage.from(SHOP_PHOTOS_BUCKET).remove(paths);
    if (error) {
      console.warn(`  ⚠ Could not remove storage for shop ${shopId}: ${error.message}`);
    }
  }
}

async function seedShopPhotos(supabase, shopId, count, shopIndex) {
  if (count <= 0) return 0;

  const sources = pickPhotoSources(count, shopIndex);
  let added = 0;

  for (const source of sources) {
    const dest = `${shopId}/${crypto.randomUUID()}.jpeg`;
    const { error: copyErr } = await supabase.storage
      .from(SHOP_PHOTOS_BUCKET)
      .copy(source, dest);

    if (copyErr) {
      console.warn(`  ⚠ Photo copy failed (${source}): ${copyErr.message}`);
      continue;
    }

    const { error: dbErr } = await supabase.from("shop_photos").insert({
      shop_id: shopId,
      storage_path: dest,
    });
    if (dbErr) throw dbErr;
    added += 1;
  }

  return added;
}

async function clearShops(supabase) {
  console.log("Clearing existing shops & related rows…");

  const { data: shops, error: shopListErr } = await supabase.from("shops").select("id");
  if (shopListErr) throw shopListErr;
  const shopIds = (shops ?? []).map((s) => s.id);

  if (shopIds.length > 0) {
    await removeShopStorageObjects(supabase, shopIds);

    for (const table of ["shop_staff", "shop_staff_history", "shop_distributor_history", "shop_photos"]) {
      const { error } = await supabase.from(table).delete().in("shop_id", shopIds);
      if (error) {
        if (error.message.includes("does not exist") || error.code === "42P01") {
          console.log(`  Skipped ${table} (table not found)`);
          continue;
        }
        throw error;
      }
      console.log(`  Cleared ${table}`);
    }

    const { error } = await supabase.from("shops").delete().in("id", shopIds);
    if (error) throw error;
    console.log(`  Deleted ${shopIds.length} shops`);
  }
}

async function loadPrerequisites(supabase) {
  const [
    { data: distributors, error: distErr },
    { data: areas, error: areaErr },
    { data: staff, error: staffErr },
  ] = await Promise.all([
    supabase.from("distributors").select("id, name, city").order("name"),
    supabase
      .from("areas")
      .select("id, name, city, sub_areas(id, name)")
      .order("name"),
    supabase.from("staff").select("id, name, role, distributor_id").order("name"),
  ]);

  if (distErr) throw distErr;
  if (areaErr) throw areaErr;
  if (staffErr) throw staffErr;

  return { distributors: distributors ?? [], areas: areas ?? [], staff: staff ?? [] };
}

async function insertShopStaff(supabase, shopId, staffIds, staffMeta) {
  if (!staffIds.length) return;

  const { error: linkErr } = await supabase.from("shop_staff").insert(
    staffIds.map((staff_id) => ({ shop_id: shopId, staff_id }))
  );
  if (linkErr) {
    if (linkErr.message.includes("does not exist") || linkErr.code === "42P01") {
      console.warn("  ⚠ shop_staff table missing — run supabase/shop-staff.sql");
      return;
    }
    throw linkErr;
  }

  const historyRows = staffIds.map((staff_id) => {
    const meta = staffMeta.get(staff_id);
    return {
      shop_id: shopId,
      staff_id,
      staff_name: meta?.name ?? "Unknown",
      staff_role: meta?.role ?? "OB",
      event: "assigned",
    };
  });

  const { error: histErr } = await supabase.from("shop_staff_history").insert(historyRows);
  if (histErr && !histErr.message.includes("does not exist")) {
    throw histErr;
  }
}

async function main() {
  const env = loadEnv();
  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
    process.exit(1);
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { distributors, areas, staff } = await loadPrerequisites(supabase);

  if (!distributors.length) {
    console.error("No distributors found. Run: npm run seed:team");
    process.exit(1);
  }
  if (!areas.length) {
    console.error("No areas found. Run: npm run seed:areas");
    process.exit(1);
  }

  const ctx = buildContext(distributors, areas, staff);
  const staffMeta = new Map(staff.map((s) => [s.id, { name: s.name, role: s.role }]));

  if (DRY_RUN) {
    console.log("\n[DRY RUN] Would seed:\n");
    SHOP_PLANS.forEach((p, i) => {
      const raw = p.build(ctx, i);
      const staffPlan = raw._staff;
      const photoCount = pickPhotoCount(i);
      const staffNote =
        staffPlan && raw._distId
          ? ` → ${staffPlan.ob ?? 0} OB, ${staffPlan.sm ?? 0} SM`
          : raw._distId
            ? " → no staff"
            : "";
      const photoNote = photoCount > 0 ? `, ${photoCount} photo${photoCount === 1 ? "" : "s"}` : "";
      console.log(`  ${i + 1}. ${raw.name ?? "(unnamed)"} — ${p.label}${staffNote}${photoNote}`);
    });
    console.log(`\nUsing ${distributors.length} distributors, ${areas.length} areas, ${staff.length} staff`);
    console.log("\nRun without --dry-run to apply.\n");
    return;
  }

  if (FRESH) {
    await clearShops(supabase);
  }

  console.log("\nMS Foods — seeding shops\n");

  let withStaff = 0;
  let withGps = 0;
  let totalPhotos = 0;

  for (let i = 0; i < SHOP_PLANS.length; i++) {
    const plan = SHOP_PLANS[i];
    const raw = plan.build(ctx, i);
    const distId = raw._distId ?? raw.distributor_id ?? null;
    const staffPlan = raw._staff;
    const insertRow = shopInsertRow(raw);

    const { data: inserted, error: shopErr } = await supabase
      .from("shops")
      .insert(insertRow)
      .select("id, name")
      .single();

    if (shopErr) {
      console.error(`Failed shop "${insertRow.name ?? "?"}":`, shopErr.message);
      process.exit(1);
    }

    if (insertRow.lat != null && insertRow.lng != null) withGps += 1;

    let staffIds = [];
    if (staffPlan && distId && (staffPlan.ob > 0 || staffPlan.sm > 0)) {
      staffIds = ctx.pickStaffIds(distId, {
        ob: staffPlan.ob ?? 0,
        sm: staffPlan.sm ?? 0,
      });
      if (staffIds.length > 0) {
        await insertShopStaff(supabase, inserted.id, staffIds, staffMeta);
        withStaff += 1;
      }
    }

    const photoCount = pickPhotoCount(i);
    const photosAdded = await seedShopPhotos(supabase, inserted.id, photoCount, i);
    totalPhotos += photosAdded;

    const staffNote = staffIds.length ? `, ${staffIds.length} staff` : "";
    const photoNote = photosAdded > 0 ? `, ${photosAdded} photo${photosAdded === 1 ? "" : "s"}` : "";
    console.log(`✅ ${inserted.name ?? "Shop"} — ${plan.label}${staffNote}${photoNote}`);
  }

  console.log("\n--- Summary ---");
  console.log(`Shops: ${SHOP_PLANS.length}`);
  console.log(`Photos: ${totalPhotos}`);
  console.log(`With GPS: ${withGps}`);
  console.log(`With assigned staff: ${withStaff}`);
  console.log("\nOpen http://localhost:3000/shops to review.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
