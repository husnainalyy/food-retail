/**
 * Step 0 verification — run: node scripts/verify-step0.mjs
 * Loads .env.local from project root (no extra deps).
 */
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

function loadEnv() {
  const path = resolve(root, ".env.local");
  const text = readFileSync(path, "utf8");
  const env = {};
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!env[key] || value && !value.includes("your_")) {
      env[key] = value;
    }
  }
  return env;
}

const env = loadEnv();
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY;

const tables = [
  "areas",
  "sub_areas",
  "distributors",
  "staff",
  "shops",
  "shop_distributor_history",
  "shop_photos",
];

function fail(msg) {
  console.error("❌", msg);
  process.exit(1);
}

function ok(msg) {
  console.log("✅", msg);
}

async function supabaseFetch(key, path, options = {}) {
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...options,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  return res;
}

console.log("\nMS Foods — Step 0 verification\n");

if (!url || url.includes("your_supabase")) {
  fail("NEXT_PUBLIC_SUPABASE_URL is missing or still a placeholder in .env.local");
}
if (!anonKey || anonKey.includes("your_")) {
  fail("NEXT_PUBLIC_SUPABASE_ANON_KEY is missing or still a placeholder");
}
if (!serviceKey || serviceKey.includes("your_")) {
  fail("SUPABASE_SERVICE_ROLE_KEY is missing or still a placeholder");
}
if (serviceKey.startsWith("yeyJ")) {
  fail(
    'SUPABASE_SERVICE_ROLE_KEY looks typoed (starts with "yeyJ"). It should start with "eyJ". Copy again from Supabase → Settings → API → service_role'
  );
}

ok(`Supabase URL: ${url}`);

// Validate anon key (401 on empty path is normal; a real table probe must not be 401)
const anonProbe = await supabaseFetch(anonKey, "areas?select=id&limit=0");
if (anonProbe.status === 401) {
  fail(
    "Anon key rejected (401). Copy the anon public key from Supabase → Settings → API."
  );
}
if (anonProbe.status === 404) {
  fail('Table "areas" not found. Run supabase/setup.sql first.');
}
ok("Anon key is valid");

// Check tables exist (service role bypasses RLS)
for (const table of tables) {
  const res = await supabaseFetch(
    serviceKey,
    `${table}?select=id&limit=1`,
    { method: "GET" }
  );
  if (res.status === 404 || res.status === 406) {
    fail(
      `Table "${table}" not found. Run supabase/setup.sql in SQL Editor.`
    );
  }
  if (!res.ok) {
    const body = await res.text();
    fail(`Table "${table}" check failed (${res.status}): ${body.slice(0, 200)}`);
  }
  ok(`Table "${table}" exists`);
}

// Check storage bucket
const bucketRes = await fetch(`${url}/storage/v1/bucket/shop-photos`, {
  headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
});
if (bucketRes.status === 404) {
  fail('Storage bucket "shop-photos" not found. Run supabase/storage.sql');
}
if (!bucketRes.ok) {
  const body = await bucketRes.text();
  fail(`Storage bucket check failed (${bucketRes.status}): ${body.slice(0, 200)}`);
}
const bucket = await bucketRes.json();
if (bucket.public) {
  fail('Bucket "shop-photos" should be private (public: false)');
}
ok('Storage bucket "shop-photos" exists (private)');

// Auth settings hint (cannot verify via API without login)
console.log("\nManual checks (Supabase Dashboard):");
console.log("  • Auth → Settings: email confirmations OFF");
console.log("  • Auth → Settings: JWT expiry = 1200 seconds");
console.log("  • Auth → Users: admin user sheikhahsanpgc2002@gmail.com exists");
console.log("\n✅ Step 0 automated checks passed. Run: npm run dev → http://localhost:3000/login\n");
