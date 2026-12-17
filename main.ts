// Validator for the Boost-X daily entry boost-x-daily-20261217-2000 on make.fun.
// No external dependencies. Run from the repo directory:
//   node --experimental-strip-types main.ts
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const PLAY_CODE: string = "makefun-armchair-patio-garlic";
const FLOOR_POST_ID: string = "2130763312912814529";
const POOL_POST_IDS: string[] = [
  "2131609664681083027",
  "2131610038150340724",
  "2131489503575740727",
  "2131489818538557641",
];

const EXPECTED_POST_IDS: string[] = [
  "2133687400199335994",
  "2133687770304708654",
  "2133688035451850998",
  "2133688344718807390",
];

const POST_URL_PATTERN: RegExp = /^https:\/\/x\.com\/Arifegy2\/status\/(\d+)$/;
const POST_URL_GLOBAL: RegExp = /https:\/\/x\.com\/Arifegy2\/status\/\d+/g;

function fail(message: string): never {
  console.log(`FAIL: ${message}`);
  process.exit(1);
}

// Every pool post must be at or above the floor post ID (numeric comparison).
const floor: bigint = BigInt(FLOOR_POST_ID);
for (const poolId of POOL_POST_IDS) {
  if (BigInt(poolId) < floor) {
    fail(`pool post ${poolId} is below floor post ${FLOOR_POST_ID}`);
  }
}

const repoDir: string = dirname(fileURLToPath(import.meta.url));

// --- POSTS.json: exactly the four expected post URLs ---
let postsRaw: string;
try {
  postsRaw = readFileSync(join(repoDir, "POSTS.json"), "utf8");
} catch {
  fail("POSTS.json could not be read");
}

let postsData: unknown;
try {
  postsData = JSON.parse(postsRaw);
} catch {
  fail("POSTS.json is not valid JSON");
}

// Collect every string value in the parsed JSON, whatever its shape.
function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value !== null && typeof value === "object") {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
}

const strings: string[] = [];
collectStrings(postsData, strings);

const postUrls: string[] = [];
for (const s of strings) {
  const matches: string[] | null = s.match(POST_URL_GLOBAL);
  if (matches) postUrls.push(...matches);
}

if (postUrls.length !== 4) {
  fail(`POSTS.json must contain exactly 4 post URLs, found ${postUrls.length}`);
}

const foundIds: string[] = [];
for (const url of postUrls) {
  const match: RegExpMatchArray | null = url.match(POST_URL_PATTERN);
  if (!match) {
    fail(`POSTS.json URL does not match the expected pattern: ${url}`);
  }
  foundIds.push(match[1]);
}

const foundSet: Set<string> = new Set(foundIds);
const expectedSet: Set<string> = new Set(EXPECTED_POST_IDS);
if (
  foundSet.size !== expectedSet.size ||
  [...expectedSet].some((id: string): boolean => !foundSet.has(id))
) {
  fail(
    `POSTS.json post IDs ${[...foundSet].sort().join(", ")} do not match the expected set ${[...expectedSet].sort().join(", ")}`,
  );
}

// --- POST_TEXTS.md: all four URLs, play code, make.fun, @makefunai ---
let textsRaw: string;
try {
  textsRaw = readFileSync(join(repoDir, "POST_TEXTS.md"), "utf8");
} catch {
  fail("POST_TEXTS.md could not be read");
}

for (const url of postUrls) {
  if (!textsRaw.includes(url)) {
    fail(`POST_TEXTS.md is missing post URL ${url}`);
  }
}
for (const required of [PLAY_CODE, "make.fun", "@makefunai"]) {
  if (!textsRaw.includes(required)) {
    fail(`POST_TEXTS.md is missing required text: ${required}`);
  }
}

// URLs must appear in POST_TEXTS.md in the same order as in POSTS.json.
let lastIndex: number = -1;
for (const url of postUrls) {
  const index: number = textsRaw.indexOf(url);
  if (index <= lastIndex) {
    fail(`POST_TEXTS.md URL order does not match POSTS.json order at ${url}`);
  }
  lastIndex = index;
}

// Each required token must appear exactly once per post (4 times total).
function countOccurrences(haystack: string, needle: string): number {
  return haystack.split(needle).length - 1;
}
for (const required of [PLAY_CODE, "make.fun", "@makefunai"]) {
  const count: number = countOccurrences(textsRaw, required);
  if (count !== 4) {
    fail(`POST_TEXTS.md must contain "${required}" exactly 4 times, found ${count}`);
  }
}

console.log(
  "OK: 4 posts validated for boost-x-daily-20261217-2000 (URL order matches POSTS.json; play code/make.fun/@makefunai each x4; 4 pool IDs >= floor)",
);
process.exit(0);
