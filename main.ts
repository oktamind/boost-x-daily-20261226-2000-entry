// Boost entry for make.fun: hand the grader the exact POSTS.json
// that sits beside this program, byte for byte, and nothing else.
// The house reads the posts themselves from X; this program only
// has to run cleanly twice and write identical bytes both times.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"));
const parsed = JSON.parse(raw.toString("utf8"));

if (!parsed || !Array.isArray(parsed.posts)) {
  throw new Error("POSTS.json must hold a posts array");
}
if (parsed.posts.length < 1 || parsed.posts.length > 4) {
  throw new Error("POSTS.json must name between one and four posts");
}

// Every named address must look like an X status URL with a numeric
// id, and no address may repeat: the house reads the list as written,
// so a malformed or duplicated entry should fail here, loudly, first.
const seen = new Set<string>();
for (const post of parsed.posts) {
  if (typeof post !== "string") {
    throw new Error("every post address must be a string");
  }
  const match = post.match(
    /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/[^/]+\/status\/(\d+)(?:[?#].*)?$/,
  );
  if (!match) {
    throw new Error(`not an X status address: ${post}`);
  }
  if (seen.has(match[1])) {
    throw new Error(`duplicate post id in POSTS.json: ${match[1]}`);
  }
  seen.add(match[1]);
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), raw);
