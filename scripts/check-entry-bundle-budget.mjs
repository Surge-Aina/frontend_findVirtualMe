#!/usr/bin/env node
/**
 * Asserts the Vite main entry chunk (script in dist/index.html) stays below budget.
 * Budget defaults to 25% headroom above a 1.4 MiB entry baseline post code-split (H5).
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const distDir = path.join(root, "dist");
const htmlPath = path.join(distDir, "index.html");

const DEFAULT_BASELINE_RAW = 1_383_550;
const HEADROOM = 1.25;
const defaultBudget = Math.ceil(DEFAULT_BASELINE_RAW * HEADROOM);
const budgetRaw = Number(process.env.ENTRY_BUNDLE_BUDGET_BYTES || defaultBudget);

if (!fs.existsSync(htmlPath)) {
  console.error("check-entry-bundle-budget: dist/index.html missing — run npm run build first");
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, "utf8");
const match = html.match(/src="(\/assets\/index-[^"]+\.js)"/);
if (!match) {
  console.error("check-entry-bundle-budget: could not find entry script in dist/index.html");
  process.exit(1);
}

const entryRel = match[1];
const entryPath = path.join(distDir, entryRel.replace(/^\//, ""));
if (!fs.existsSync(entryPath)) {
  console.error(`check-entry-bundle-budget: entry file missing: ${entryPath}`);
  process.exit(1);
}

const raw = fs.readFileSync(entryPath);
const gzip = zlib.gzipSync(raw);
const rawBytes = raw.length;
const gzipBytes = gzip.length;

const human = (n) => `${(n / 1024 / 1024).toFixed(2)} MiB`;
console.log(
  `Entry ${path.basename(entryPath)}: raw ${rawBytes} (${human(rawBytes)}), gzip ${gzipBytes} (${human(gzipBytes)}), budget raw ${budgetRaw} (${human(budgetRaw)})`
);

if (rawBytes > budgetRaw) {
  console.error(
    `Entry bundle exceeds budget by ${rawBytes - budgetRaw} bytes. Avoid static imports of heavy pages (redoc, three, pdfjs) in App.jsx.`
  );
  process.exit(1);
}

console.log("Entry bundle within budget.");