// Entry program for make.fun's "JSON Cleanup Sprint" bounty.
//
// The judged entry is the text of a Node.js 22 program that reads a
// JSON array of objects from stdin, keeps the first record for each
// id, sorts the survivors by ascending numeric id, and writes the
// resulting JSON array to stdout with every field preserved. This
// program writes that source text to /output/entry.txt (or to
// entry.txt beside main.ts when /output is not writable).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY = `// JSON cleanup: first record per id wins, survivors sorted by id.
// One Map pass (O(n)), then one sort of the survivors; records are
// stored whole, never rebuilt, so nested fields survive untouched.
const fs = require("node:fs");

// Tolerate a UTF-8 BOM or surrounding whitespace before the array.
const input = fs.readFileSync(0, "utf8").replace(/^\\uFEFF/, "");
const records = JSON.parse(input);

const firstById = new Map();
for (const record of records) {
  // Map keys use SameValueZero, so -0 and 0 are the same id; a later
  // duplicate, whatever data it carries, never replaces the first.
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Numeric comparison, not string order and not subtraction, so
// negative and large safe-integer ids sort by value; [] stays [].
const sorted = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0,
);

process.stdout.write(JSON.stringify(sorted) + "\\n");
`;

function writeEntry(): string {
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  try {
    mkdirSync(outputDir, { recursive: true });
    const destination = join(outputDir, "entry.txt");
    writeFileSync(destination, ENTRY, "utf8");
    return destination;
  } catch {
    const here = dirname(fileURLToPath(import.meta.url));
    const destination = join(here, "entry.txt");
    writeFileSync(destination, ENTRY, "utf8");
    return destination;
  }
}

writeEntry();
