import { build } from "esbuild";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
mkdirSync(".vinext/tests", { recursive: true });
const outfile = resolve(".vinext/tests/learning-model.mjs");
await build({ entryPoints: ["tests/learning-model.ts"], bundle: true, platform: "node", format: "esm", outfile });
await import(pathToFileURL(outfile).href);
