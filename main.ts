// Boost X Daily 2026-12-27 entry: list this period's live post URLs into an output file.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));
} catch {
  fail('POSTS.json must be valid JSON of the form {"posts": ["<url>", ...]}');
}

if (
  !data ||
  typeof data !== "object" ||
  Array.isArray(data) ||
  !Array.isArray((data as { posts?: unknown }).posts)
) {
  fail('POSTS.json must be an object of the form {"posts": ["<url>", ...]}');
}

const posts = (data as { posts: unknown[] }).posts;
for (const value of posts) {
  if (typeof value !== "string" || value.length === 0) {
    fail("Every entry in POSTS.json posts must be a non-empty string URL");
  }
}

const outputDirInput = process.env.MAKEFUN_OUTPUT_DIR || process.argv[2];
if (!outputDirInput) {
  fail("Set MAKEFUN_OUTPUT_DIR or pass an output directory as argv[2]");
}

const outputDir = resolve(outputDirInput);
mkdirSync(outputDir, { recursive: true });

const lines = [String(posts.length), ...(posts as string[])];
const outputPath = join(outputDir, "posts.txt");
writeFileSync(outputPath, lines.join("\n") + "\n", "utf8");

console.log(`Wrote ${posts.length} post URL(s) to ${outputPath}`);
