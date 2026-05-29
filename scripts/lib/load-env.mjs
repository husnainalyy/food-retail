import { readFileSync, existsSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));

export function loadEnv(root = resolve(__dirname, "../..")) {
  const path = resolve(root, ".env.local");
  if (!existsSync(path)) {
    throw new Error(".env.local not found in project root");
  }
  const text = readFileSync(path, "utf8");
  const env = {};
  for (const line of text.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!env[key] || (value && !value.includes("your_"))) {
      env[key] = value;
    }
  }
  return env;
}
