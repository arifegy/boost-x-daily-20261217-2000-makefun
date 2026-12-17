// Validator for the make.fun Boost-X entry boost-x-daily-20261217-2000.
// Skeleton phase: POSTS.json is {"posts":[]} and the play code is the
// placeholder [PLAY_CODE]; this checks the four fresh draft texts in
// POST_TEXTS.md carry @makefunai, make.fun and the placeholder, and that
// the floor post is named. Once posts are published, POSTS.json must hold
// exactly 4 unique @Arifegy2 status URLs, each also listed in POST_TEXTS.md.
// Run with: node main.ts

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const FLOOR_POST_ID = "2130763312912814529";
const PLAY_CODE_PLACEHOLDER = "[PLAY_CODE]";
const POST_URL = /^https:\/\/x\.com\/Arifegy2\/status\/\d+$/;

function fail(reason: string): never {
  console.error(`FAIL: ${reason}`);
  process.exit(1);
}

let posts: unknown;
try {
  posts = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8")).posts;
} catch (error) {
  fail(`POSTS.json unreadable: ${(error as Error).message}`);
}
if (!Array.isArray(posts)) fail('POSTS.json must contain a "posts" array');

let texts: string;
try {
  texts = readFileSync(join(here, "POST_TEXTS.md"), "utf8");
} catch (error) {
  fail(`POST_TEXTS.md unreadable: ${(error as Error).message}`);
}

if (!texts.includes(FLOOR_POST_ID)) {
  fail(`POST_TEXTS.md is missing the floor post ID ${FLOOR_POST_ID}`);
}

const draftLines = texts
  .split("\n")
  .filter((line) => line.trimStart().startsWith("- Text:"));
if (draftLines.length !== 4) {
  fail(`expected exactly 4 draft text lines, found ${draftLines.length}`);
}
for (const [index, line] of draftLines.entries()) {
  for (const token of ["@makefunai", "make.fun", PLAY_CODE_PLACEHOLDER]) {
    if (!line.includes(token)) {
      fail(`draft text ${index + 1} is missing "${token}"`);
    }
  }
}

if (posts.length === 0) {
  console.log(
    `OK skeleton: 4 fresh drafts ready for make.fun Boost-X 20261217 ` +
      `(floor ${FLOOR_POST_ID}, play code placeholder, no posts yet).`,
  );
  process.exit(0);
}

if (posts.length !== 4) fail(`expected exactly 4 posts, found ${posts.length}`);
if (new Set(posts).size !== posts.length) fail("post URLs must be unique");
for (const url of posts) {
  if (typeof url !== "string" || !POST_URL.test(url)) {
    fail(`invalid post URL: ${String(url)}`);
  }
  if (!texts.includes(url)) fail(`POST_TEXTS.md is missing post URL: ${url}`);
}

console.log(
  `OK: 4 unique @Arifegy2 quote posts verified for make.fun Boost-X 20261217 ` +
    `(floor ${FLOOR_POST_ID}).`,
);
