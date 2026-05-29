/**
 * Seed distributors & staff with varied team shapes (OB / SM / Both).
 *
 * Usage:
 *   node scripts/seed-team.mjs           # add seed data (keeps existing rows)
 *   node scripts/seed-team.mjs --fresh   # delete ALL staff & distributors, then seed
 *   node scripts/seed-team.mjs --dry-run # print plan only
 *
 * Requires .env.local:
 *   NEXT_PUBLIC_SUPABASE_URL
 *   SUPABASE_SERVICE_ROLE_KEY
 *
 * Run team-extensions.sql first if optional columns are missing.
 */
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "./lib/load-env.mjs";

const args = new Set(process.argv.slice(2));
const FRESH = args.has("--fresh");
const DRY_RUN = args.has("--dry-run");

const CITIES = ["Lahore", "Karachi", "Islamabad", "Faisalabad", "Multan", "Rawalpindi"];

const OB_NAMES = [
  "Ahmed Raza",
  "Bilal Hussain",
  "Usman Tariq",
  "Faisal Mehmood",
  "Hassan Ali",
  "Imran Siddiqui",
  "Kamran Akhtar",
  "Nadeem Qureshi",
  "Saad Malik",
  "Tariq Javed",
  "Waqas Butt",
  "Zeeshan Iqbal",
  "Arslan Haider",
  "Danish Khan",
  "Hamza Sheikh",
];

const SM_NAMES = [
  "Ali Rauf",
  "Farhan Saleem",
  "Junaid Mirza",
  "Kashif Anwar",
  "Mubashir Latif",
  "Omar Farooq",
  "Rashid Mahmood",
  "Shahzad Naeem",
  "Yasir Hamid",
  "Zubair Rafiq",
  "Adnan Gill",
  "Babar Azam",
  "Fahad Chaudhry",
  "Haroon Saeed",
  "Irfan Bajwa",
];

const BOTH_NAMES = [
  "Asad Mehmood",
  "Ehsan ul Haq",
  "Ghulam Abbas",
  "Javed Iqbal",
  "Khurram Shah",
  "Liaqat Ali",
  "Noman Haider",
  "Qasim Rana",
];

let obIdx = 0;
let smIdx = 0;
let bothIdx = 0;

function nextName(pool, idxRef) {
  const name = pool[idxRef.i % pool.length];
  idxRef.i += 1;
  return name;
}

function richDistributor(name, cityIndex) {
  const city = CITIES[cityIndex % CITIES.length];
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "");
  return {
    name,
    contact_person: `Mr. ${name.split(" ")[0]}`,
    phone: `03${10 + (cityIndex % 5)}${String(1000000 + cityIndex * 7919).slice(-7)}`,
    phone_secondary: cityIndex % 3 === 0 ? `042${3590000 + cityIndex}` : null,
    email: `${slug}@example.pk`,
    address: `Plot ${12 + cityIndex}, Industrial Area, ${city}`,
    city,
    notes: `Seed distributor — ${city} territory. Rich profile.`,
  };
}

function minimalDistributor(name) {
  return { name };
}

function richStaff(name, role, distributorId, n) {
  const city = CITIES[n % CITIES.length];
  const slug = name.toLowerCase().replace(/\s+/g, ".");
  return {
    name,
    role,
    distributor_id: distributorId,
    phone: `03${11 + (n % 4)}${String(2000000 + n * 3571).slice(-7)}`,
    phone_secondary: n % 4 === 0 ? `03${12 + (n % 3)}${String(3000000 + n).slice(-7)}` : null,
    email: `${slug}@staff.example.pk`,
    address: `House ${40 + n}, ${city}`,
    city,
    cnic: `35201-${String(1000000 + n * 17).slice(-7)}-${n % 10}`,
    emergency_contact: "Family contact",
    emergency_phone: `03${13 + (n % 2)}${String(4000000 + n).slice(-7)}`,
    notes: `Field ${role} — full contact on file.`,
  };
}

function minimalStaff(name, role, distributorId) {
  return {
    name,
    role,
    distributor_id: distributorId ?? null,
  };
}

/**
 * Each entry: distributor + staff plan after insert.
 * staff: array of { role, profile: 'rich'|'minimal', count? } or { roles: ['OB','SM'], profile }
 */
const DISTRIBUTOR_PLANS = [
  {
    label: "Large team (10 mixed)",
    distributor: (i) => richDistributor("Al-Fatah Distribution", i),
    staff: [
      { role: "OB", profile: "rich", count: 4 },
      { role: "SM", profile: "rich", count: 3 },
      { role: "Both", profile: "minimal", count: 3 },
    ],
  },
  {
    label: "No staff",
    distributor: () => minimalDistributor("Bismillah Traders"),
    staff: [],
  },
  {
    label: "2 OB + 2 SM",
    distributor: (i) => richDistributor("Capital Foods Lahore", i),
    staff: [
      { role: "OB", profile: "minimal", count: 2 },
      { role: "SM", profile: "minimal", count: 2 },
    ],
  },
  {
    label: "1 OB + 1 SM",
    distributor: (i) => minimalDistributor("Delta Distributors"),
    staff: [
      { role: "OB", profile: "rich", count: 1 },
      { role: "SM", profile: "rich", count: 1 },
    ],
  },
  {
    label: "1 OB + 1 SM + 1 Both",
    distributor: (i) => richDistributor("Eastern Line Marketing", i),
    staff: [
      { role: "OB", profile: "minimal", count: 1 },
      { role: "SM", profile: "minimal", count: 1 },
      { role: "Both", profile: "rich", count: 1 },
    ],
  },
  {
    label: "2 order bookers only",
    distributor: (i) => minimalDistributor("FastMove Supplies"),
    staff: [{ role: "OB", profile: "rich", count: 2 }],
  },
  {
    label: "2 salesmen only",
    distributor: (i) => richDistributor("Gulf Marketing Co.", i),
    staff: [{ role: "SM", profile: "rich", count: 2 }],
  },
  {
    label: "1 both-role only",
    distributor: () => minimalDistributor("Hassan & Sons"),
    staff: [{ role: "Both", profile: "minimal", count: 1 }],
  },
  {
    label: "2 both-role only",
    distributor: (i) => richDistributor("Imperial Trade Link", i),
    staff: [{ role: "Both", profile: "rich", count: 2 }],
  },
  {
    label: "3 OB + 1 Both",
    distributor: (i) => minimalDistributor("Jinnah Distribution"),
    staff: [
      { role: "OB", profile: "minimal", count: 3 },
      { role: "Both", profile: "rich", count: 1 },
    ],
  },
  {
    label: "1 OB + 2 SM + 1 Both",
    distributor: (i) => richDistributor("Karachi Central Foods", i),
    staff: [
      { role: "OB", profile: "rich", count: 1 },
      { role: "SM", profile: "minimal", count: 2 },
      { role: "Both", profile: "minimal", count: 1 },
    ],
  },
  {
    label: "No staff (minimal)",
    distributor: () => minimalDistributor("Lahore Prime Traders"),
    staff: [],
  },
  {
    label: "5 mixed staff",
    distributor: (i) => richDistributor("Metro Link Distributors", i),
    staff: [
      { role: "OB", profile: "rich", count: 2 },
      { role: "SM", profile: "minimal", count: 2 },
      { role: "Both", profile: "rich", count: 1 },
    ],
  },
  {
    label: "6 mostly OB",
    distributor: (i) => minimalDistributor("National Foods Network"),
    staff: [
      { role: "OB", profile: "minimal", count: 4 },
      { role: "SM", profile: "rich", count: 1 },
      { role: "Both", profile: "minimal", count: 1 },
    ],
  },
  {
    label: "Rich profile, 4 SM heavy",
    distributor: (i) => richDistributor("Punjab Sales Agency", i),
    staff: [
      { role: "SM", profile: "rich", count: 4 },
      { role: "OB", profile: "minimal", count: 1 },
    ],
  },
  {
    label: "Minimal, 8 staff blend",
    distributor: () => minimalDistributor("Qadri Wholesale"),
    staff: [
      { role: "OB", profile: "rich", count: 3 },
      { role: "SM", profile: "rich", count: 3 },
      { role: "Both", profile: "minimal", count: 2 },
    ],
  },
];

const UNASSIGNED_STAFF = [
  { role: "OB", profile: "rich" },
  { role: "OB", profile: "minimal" },
  { role: "SM", profile: "rich" },
  { role: "SM", profile: "minimal" },
  { role: "Both", profile: "rich" },
];

function buildStaffRows(plan, distributorId, globalCounter) {
  const rows = [];
  let n = globalCounter;

  for (const group of plan) {
    const pool =
      group.role === "OB" ? OB_NAMES : group.role === "SM" ? SM_NAMES : BOTH_NAMES;
    const idxRef =
      group.role === "OB" ? { i: obIdx } : group.role === "SM" ? { i: smIdx } : { i: bothIdx };

    for (let c = 0; c < group.count; c++) {
      const name = nextName(pool, idxRef);
      if (group.role === "OB") obIdx = idxRef.i;
      if (group.role === "SM") smIdx = idxRef.i;
      if (group.role === "Both") bothIdx = idxRef.i;

      const row =
        group.profile === "rich"
          ? richStaff(name, group.role, distributorId, n++)
          : minimalStaff(name, group.role, distributorId);
      rows.push(row);
    }
  }

  return { rows, nextCounter: n };
}

async function clearTeam(supabase) {
  console.log("Clearing existing staff & distributors…");
  const { data: staff, error: staffListErr } = await supabase.from("staff").select("id");
  if (staffListErr) throw staffListErr;
  if (staff?.length) {
    const { error } = await supabase
      .from("staff")
      .delete()
      .in(
        "id",
        staff.map((s) => s.id)
      );
    if (error) throw error;
    console.log(`  Deleted ${staff.length} staff`);
  }

  const { data: distributors, error: distListErr } = await supabase
    .from("distributors")
    .select("id");
  if (distListErr) throw distListErr;
  if (distributors?.length) {
    const { error } = await supabase
      .from("distributors")
      .delete()
      .in(
        "id",
        distributors.map((d) => d.id)
      );
    if (error) throw error;
    console.log(`  Deleted ${distributors.length} distributors`);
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

  let staffCounter = 0;
  const summary = [];

  if (DRY_RUN) {
    console.log("\n[DRY RUN] Would seed:\n");
    DISTRIBUTOR_PLANS.forEach((p, i) => {
      const staffCount = p.staff.reduce((sum, g) => sum + g.count, 0);
      console.log(`  ${i + 1}. ${p.label} — "${p.distributor(i).name}" (${staffCount} staff)`);
    });
    console.log(`  + ${UNASSIGNED_STAFF.length} unassigned staff`);
    console.log("\nRun without --dry-run to apply.\n");
    return;
  }

  if (FRESH) {
    await clearTeam(supabase);
  }

  console.log("\nMS Foods — seeding team\n");

  for (let i = 0; i < DISTRIBUTOR_PLANS.length; i++) {
    const plan = DISTRIBUTOR_PLANS[i];
    const distRow = plan.distributor(i);

    const { data: inserted, error: distErr } = await supabase
      .from("distributors")
      .insert(distRow)
      .select("id, name")
      .single();

    if (distErr) {
      console.error(`Failed distributor "${distRow.name}":`, distErr.message);
      process.exit(1);
    }

    const { rows: staffRows } = buildStaffRows(plan.staff, inserted.id, staffCounter);
    staffCounter += staffRows.length;

    if (staffRows.length > 0) {
      const { error: staffErr } = await supabase.from("staff").insert(staffRows);
      if (staffErr) {
        console.error(`Failed staff for "${inserted.name}":`, staffErr.message);
        process.exit(1);
      }
    }

    summary.push({
      name: inserted.name,
      staff: staffRows.length,
      label: plan.label,
    });
    console.log(`✅ ${inserted.name} — ${staffRows.length} staff (${plan.label})`);
  }

  const unassignedRows = [];
  for (const spec of UNASSIGNED_STAFF) {
    const pool = spec.role === "OB" ? OB_NAMES : spec.role === "SM" ? SM_NAMES : BOTH_NAMES;
    const idxRef =
      spec.role === "OB" ? { i: obIdx } : spec.role === "SM" ? { i: smIdx } : { i: bothIdx };
    const name = nextName(pool, idxRef);
    if (spec.role === "OB") obIdx = idxRef.i;
    if (spec.role === "SM") smIdx = idxRef.i;
    if (spec.role === "Both") bothIdx = idxRef.i;

    unassignedRows.push(
      spec.profile === "rich"
        ? richStaff(name, spec.role, null, staffCounter++)
        : minimalStaff(name, spec.role, null)
    );
  }

  if (unassignedRows.length > 0) {
    const { error } = await supabase.from("staff").insert(unassignedRows);
    if (error) {
      console.error("Failed unassigned staff:", error.message);
      process.exit(1);
    }
    console.log(`✅ ${unassignedRows.length} staff without distributor`);
  }

  const totalStaff = summary.reduce((s, d) => s + d.staff, 0) + unassignedRows.length;
  console.log("\n--- Summary ---");
  console.log(`Distributors: ${summary.length}`);
  console.log(`Staff: ${totalStaff} (${unassignedRows.length} unassigned)`);
  console.log("\nOpen http://localhost:3000/distributors to review.\n");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
