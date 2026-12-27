import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const postsPath = join(here, "POSTS.json");
const raw = readFileSync(postsPath, "utf8");
const data = JSON.parse(raw);

if (!data || typeof data !== "object" || Array.isArray(data) || !Array.isArray(data.posts)) {
  throw new Error('POSTS.json must be an object of the form {"posts": ["<url>", ...]}');
}

const posts: string[] = data.posts.map((value: unknown) => {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error("Every entry in POSTS.json posts must be a non-empty string URL");
  }
  return value;
});

const outputDirInput = process.env.MAKEFUN_OUTPUT_DIR || process.argv[2];
if (!outputDirInput) {
  throw new Error("Set MAKEFUN_OUTPUT_DIR or pass an output directory as argv[2]");
}

const outputDir = resolve(outputDirInput);
mkdirSync(outputDir, { recursive: true });

const lines = [String(posts.length), ...posts];
const outputPath = join(outputDir, "posts.txt");
try {
  writeFileSync(outputPath, lines.join("\n") + "\n", "utf8");
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`Failed to write ${outputPath}: ${message}`);
  process.exitCode = 1;
  throw error;
}

console.log(`Wrote ${posts.length} post URL(s) to ${outputPath}`);
