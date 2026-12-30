import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

// Wrangler's migration ledger makes repeated setup safe; never reset local data.
const dir = resolve("dist/server");
const source = resolve(dir, "wrangler.json");
let config;
try { config = JSON.parse(readFileSync(source, "utf8")); }
catch { console.error("Run npm run build before applying migrations."); process.exit(1); }
const binding = config.d1_databases?.find(d => d.binding === "DB");
if (!binding) { console.error("Missing DB binding."); process.exit(1); }
binding.migrations_dir = "../../drizzle";
const temporary = resolve(dir, "wrangler.local-migrations.json");
writeFileSync(temporary, JSON.stringify(config));
try {
  const result = spawnSync(process.execPath, [
    "--import", "./scripts/sites-env.mjs",
    "./node_modules/wrangler/bin/wrangler.js", "d1", "migrations", "apply", "DB",
    "--local", "--config", temporary, "--persist-to", ".wrangler/state"
  ], { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally { unlinkSync(temporary); }
