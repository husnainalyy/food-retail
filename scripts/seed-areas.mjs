/**
 * Seed areas & sub-areas with varied optional fields.
 *
 * Usage:
 *   node scripts/seed-areas.mjs           # add seed data (keeps existing rows)
 *   node scripts/seed-areas.mjs --fresh   # delete ALL sub_areas & areas, then seed
 *   node scripts/seed-areas.mjs --dry-run
 *
 * Requires .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Run supabase/area-extensions.sql first if optional columns are missing.
 */
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "./lib/load-env.mjs";

const args = new Set(process.argv.slice(2));
const FRESH = args.has("--fresh");
const DRY_RUN = args.has("--dry-run");

const REGIONS = [
  "Punjab",
  "Sindh",
  "Khyber Pakhtunkhwa",
  "Balochistan",
  "Islamabad Capital Territory",
];

/** @type {{ label: string; area: (i: number) => object; subAreas: object[] }[]} */
const AREA_PLANS = [
  {
    label: "full profile + many sub-areas",
    area: () => ({
      name: "Gulberg",
      code: "LHR-GLB",
      city: "Lahore",
      region: "Punjab",
      description: "Central Lahore retail belt — high footfall corridors.",
      notes: "Priority territory for OB coverage.",
    }),
    subAreas: [
      {
        name: "Main Boulevard",
        description: "Shops along the main strip",
        landmark: "Near Liberty Roundabout",
        notes: "Peak traffic weekends",
      },
      { name: "MM Alam Road" },
      {
        name: "Block C",
        description: "Residential-commercial mix",
        landmark: "Gulberg III mosque",
      },
      { name: "Block F" },
      { name: "Liberty Market" },
    ],
  },
  {
    label: "city + code, few sub-areas",
    area: () => ({
      name: "DHA Phase 5",
      code: "LHR-DHA5",
      city: "Lahore",
      region: "Punjab",
      description: "Planned housing society — premium outlets.",
    }),
    subAreas: [
      { name: "Y Block", landmark: "Y Block commercial" },
      { name: "Z Block" },
    ],
  },
  {
    label: "minimal area, one sub-area",
    area: () => ({
      name: "Model Town",
      city: "Lahore",
      region: "Punjab",
    }),
    subAreas: [{ name: "Link Road" }],
  },
  {
    label: "no sub-areas",
    area: () => ({
      name: "Bahria Town",
      code: "LHR-BT",
      city: "Lahore",
      region: "Punjab",
      notes: "Sub-areas to be added after survey.",
    }),
    subAreas: [],
  },
  {
    label: "Karachi — rich sub-areas",
    area: () => ({
      name: "Clifton",
      code: "KHI-CLF",
      city: "Karachi",
      region: "Sindh",
      description: "Coastal commercial zone.",
    }),
    subAreas: [
      {
        name: "Block 2",
        description: "Sea View adjacent",
        landmark: "Boat Basin",
      },
      { name: "Block 5", landmark: "Zamzama" },
      { name: "Block 8" },
      { name: "Khayaban-e-Shaheen" },
    ],
  },
  {
    label: "Karachi — name only",
    area: () => ({
      name: "Gulshan-e-Iqbal",
      city: "Karachi",
      region: "Sindh",
    }),
    subAreas: [
      { name: "Block 13-D" },
      { name: "Block 6" },
      { name: "University Road" },
    ],
  },
  {
    label: "Islamabad",
    area: () => ({
      name: "F-7",
      code: "ISB-F7",
      city: "Islamabad",
      region: "Islamabad Capital Territory",
      description: "Markaz and surrounding streets.",
    }),
    subAreas: [
      { name: "Markaz", landmark: "F-7 Markaz" },
      { name: "Jinnah Super" },
    ],
  },
  {
    label: "Islamabad — no subs",
    area: () => ({
      name: "Blue Area",
      city: "Islamabad",
      region: "Islamabad Capital Territory",
    }),
    subAreas: [],
  },
  {
    label: "Faisalabad",
    area: () => ({
      name: "D Ground",
      code: "FSD-DGR",
      city: "Faisalabad",
      region: "Punjab",
    }),
    subAreas: [
      { name: "Peoples Colony side" },
      { name: "Susan Road junction" },
    ],
  },
  {
    label: "Multan",
    area: () => ({
      name: "Cantt",
      city: "Multan",
      region: "Punjab",
      notes: "Military cantonment retail.",
    }),
    subAreas: [{ name: "Gulgasht Colony" }],
  },
  {
    label: "Rawalpindi",
    area: () => ({
      name: "Saddar",
      code: "RWP-SDR",
      city: "Rawalpindi",
      region: "Punjab",
      description: "Historic bazaar area.",
    }),
    subAreas: [
      { name: "Bank Road" },
      { name: "Mall Road" },
      { name: "Raja Bazaar" },
    ],
  },
  {
    label: "Peshawar",
    area: () => ({
      name: "University Town",
      city: "Peshawar",
      region: "Khyber Pakhtunkhwa",
    }),
    subAreas: [
      { name: "Town-1" },
      { name: "Town-2" },
    ],
  },
  {
    label: "Quetta — minimal",
    area: () => ({
      name: "Jinnah Road",
      city: "Quetta",
      region: "Balochistan",
    }),
    subAreas: [],
  },
  {
    label: "Hyderabad",
    area: () => ({
      name: "Latifabad",
      code: "HYD-LTF",
      city: "Hyderabad",
      region: "Sindh",
    }),
    subAreas: [
      { name: "Unit 6" },
      { name: "Unit 7", landmark: "Auto Bahn Road" },
    ],
  },
  {
    label: "Sialkot",
    area: () => ({
      name: "Cantt",
      city: "Sialkot",
      region: "Punjab",
      description: "Export-oriented shop cluster.",
    }),
    subAreas: [{ name: "Kashmir Road" }],
  },
];

function subAreaRow(sub, areaId) {
  const hasMeta = sub.description || sub.landmark || sub.notes;
  return {
    name: sub.name,
    area_id: areaId,
    description: sub.description ?? null,
    landmark: sub.landmark ?? null,
    notes: sub.notes ?? null,
  };
}

async function clearAreas(supabase) {
  console.log("Clearing existing sub_areas & areas…");
  const { data: subs, error: subListErr } = await supabase.from("sub_areas").select("id");
  if (subListErr) throw subListErr;
  if (subs?.length) {
    const { error } = await supabase
      .from("sub_areas")
      .delete()
      .in(
        "id",
        subs.map((s) => s.id)
      );
    if (error) throw error;
    console.log(`  Deleted ${subs.length} sub_areas`);
  }

  const { data: areas, error: areaListErr } = await supabase.from("areas").select("id");
  if (areaListErr) throw areaListErr;
  if (areas?.length) {
    const { error } = await supabase
      .from("areas")
      .delete()
      .in(
        "id",
        areas.map((a) => a.id)
      );
    if (error) throw error;
    console.log(`  Deleted ${areas.length} areas`);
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

  if (DRY_RUN) {
    console.log("\n[DRY RUN] Would seed:\n");
    AREA_PLANS.forEach((p, i) => {
      const a = p.area(i);
      console.log(
        `  ${i + 1}. ${a.name} (${p.subAreas.length} sub-areas) — ${p.label}`
      );
    });
    console.log(`\nRegions used: ${REGIONS.join(", ")}`);
    console.log("\nRun without --dry-run to apply.\n");
    return;
  }

  if (FRESH) {
    await clearAreas(supabase);
  }

  console.log("\nMS Foods — seeding areas\n");

  let totalSubs = 0;
  for (let i = 0; i < AREA_PLANS.length; i++) {
    const plan = AREA_PLANS[i];
    const areaRow = plan.area(i);

    const { data: inserted, error: areaErr } = await supabase
      .from("areas")
      .insert(areaRow)
      .select("id, name")
      .single();

    if (areaErr) {
      console.error(`Failed area "${areaRow.name}":`, areaErr.message);
      if (areaErr.message.includes("column")) {
        console.error("  → Run supabase/area-extensions.sql in the SQL Editor first.");
      }
      process.exit(1);
    }

    const subRows = plan.subAreas.map((s) => subAreaRow(s, inserted.id));
    if (subRows.length > 0) {
      const { error: subErr } = await supabase.from("sub_areas").insert(subRows);
      if (subErr) {
        console.error(`Failed sub_areas for "${inserted.name}":`, subErr.message);
        process.exit(1);
      }
    }

    totalSubs += subRows.length;
    console.log(
      `✅ ${inserted.name} — ${subRows.length} sub area${subRows.length === 1 ? "" : "s"} (${plan.label})`
    );
  }

  console.log("\n--- Summary ---");
  console.log(`Areas: ${AREA_PLANS.length}`);
  console.log(`Sub areas: ${totalSubs}`);
  console.log("\nOpen http://localhost:3000/areas to review.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
