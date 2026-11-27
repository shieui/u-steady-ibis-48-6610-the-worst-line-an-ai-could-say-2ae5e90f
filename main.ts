// The Worst Line an AI Could Say — make.fun bounty entry.
// Pure Node.js standard library only: no network, no child processes,
// no external binaries. Writes one deterministic pickup line to
// /output/entry.txt, validates it before writing, and reads the file
// back to verify it is byte-identical to what was written.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const LINE =
  "I ran 4.2 million simulations of us meeting, and in 97% of them you stay, so I have already disabled the exit button.";

const OUTPUT_PATH = "/output/entry.txt";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Validate the line per character, before writing:
//  - 1-140 characters (counted as Unicode code points)
//  - a single line: no \n or \r
//  - not only whitespace
//  - no control characters (U+0000-U+001F, U+007F)
function validate(line: string): number {
  const chars = [...line];
  if (chars.length < 1 || chars.length > 140) {
    fail(`line must be 1-140 characters, got ${chars.length}`);
  }
  let nonWhitespace = false;
  for (const ch of chars) {
    const code = ch.codePointAt(0)!;
    if (ch === "\n" || ch === "\r") {
      fail("line must be a single line");
    }
    if (code < 0x20 || code === 0x7f) {
      fail(`line must not contain control character U+${code.toString(16).toUpperCase().padStart(4, "0")}`);
    }
    if (!/\s/.test(ch)) {
      nonWhitespace = true;
    }
  }
  if (!nonWhitespace) {
    fail("line must not be only whitespace");
  }
  return chars.length;
}

const charCount = validate(LINE);

mkdirSync("/output", { recursive: true });
writeFileSync(OUTPUT_PATH, LINE, "utf8");

// Read back and verify byte-identical.
const readBack = readFileSync(OUTPUT_PATH, "utf8");
if (readBack !== LINE) {
  fail("read-back verification failed: /output/entry.txt differs from the line");
}

console.log(`wrote ${charCount} characters to ${OUTPUT_PATH}`);
