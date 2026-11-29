#!/usr/bin/env node
/**
 * Strips absolute checkout paths out of Playwright's JSON report.
 *
 * Playwright writes `configFile`, `rootDir`, `testDir`, `outputDir` and spec
 * `file` fields as absolute paths, and embeds them again inside failure
 * `stack`/`message` strings. A report generated in a local checkout therefore
 * publishes the developer's home directory. Replacing the checkout prefix with
 * a repo-relative one keeps the report readable without leaking that path.
 *
 * Run after a browser-test run, before committing docs/verification/.
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "..");

const targets = [
  join(repoRoot, "docs/verification/browser-results.json"),
  join(repoRoot, "docs/verification/compare/browser-results.json"),
];

/**
 * Replaces the checkout root with "." and any remaining home directory with
 * "~", anywhere in the string. Works on embedded paths inside stack traces,
 * which a whole-string comparison would miss.
 */
function scrubString(value) {
  if (!value.includes("/")) return value;
  return value
    .split(repoRoot + "/").join("")
    .split(repoRoot).join(".")
    .replace(/\/(?:Users|home)\/[^/\s"']+/g, "~");
}

function scrub(value) {
  if (Array.isArray(value)) return value.map(scrub);
  if (value && typeof value === "object") {
    const out = {};
    for (const [key, child] of Object.entries(value)) out[key] = scrub(child);
    return out;
  }
  return typeof value === "string" ? scrubString(value) : value;
}

for (const target of targets) {
  if (!existsSync(target)) continue;
  const raw = readFileSync(target, "utf8");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    console.warn(`skip (not JSON): ${relative(repoRoot, target)}`);
    continue;
  }
  const next = JSON.stringify(scrub(parsed), null, 2) + "\n";
  if (next === raw) {
    console.log(`clean: ${relative(repoRoot, target)}`);
  } else {
    writeFileSync(target, next);
    console.log(`scrubbed: ${relative(repoRoot, target)}`);
  }
}
