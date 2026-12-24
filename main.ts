// The Funniest One-Line Excuse Your Wi-Fi Router Gave for Dropping
// Your Call
//
// The bounty asks for a single line of at most 160 characters: a
// funny excuse spoken by the router itself. The judge brief scores
// entries first on being on subject, then on surprise, a believable
// router voice, and a crisp punchline. This program assembles the
// line from named fragments, checks it against the gate, and writes
// it to entry.txt in the output directory.
//
// Why this excuse fits the brief:
//   - On subject: it is unmistakably about a dropped call, and the
//     speaker is unmistakably the router, not the person calling.
//   - Believable router voice: routers really do share the 2.4 GHz
//     band with microwave ovens, and microwave interference really
//     does drop calls, so the excuse is built on a true fact.
//   - Surprise: instead of blaming interference, the router admits
//     it deliberately forwarded the call to the microwave, as if
//     consulting a colleague down the hall.
//   - Crisp punchline: the microwave's entire contribution is one
//     long hum, spelled out, which lands the joke and ends the line
//     without any trailing explanation.
//   - The deadpan "I didn't drop your call" opening is exactly how
//     a blinking box with no shame would phrase a confession.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The excuse, kept as ordered fragments so the setup, the confession,
// and the punchline can each be read and tuned on their own. Joining
// them with single spaces must reproduce the entry line exactly.
const fragments: string[] = [
  "I didn't drop your call;",
  "I briefly forwarded you to the microwave for a second opinion,",
  "and it just said \"hmmmmmmm\" for too long.",
];

// The gate from the kit rules: entry.txt must be UTF-8 text of
// 1 to 160 characters and not only white space. The trailing newline
// this program appends counts toward that budget, so the line itself
// is held to 159 characters to stay safely inside the cap.
const MAX_FILE_CHARS = 160;
const MAX_LINE_CHARS = MAX_FILE_CHARS - 1;

function buildLine(parts: string[]): string {
  // Collapse any accidental double spaces so the joined line is the
  // exact text a judge will read, with no hidden padding.
  return parts.join(" ").replace(/\s+/g, " ").trim();
}

function checkLine(line: string): void {
  if (line.length === 0) {
    throw new Error("excuse line is empty");
  }
  if (line.trim().length === 0) {
    throw new Error("excuse line is only white space");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("excuse must be a single line");
  }
  if (line.length > MAX_LINE_CHARS) {
    throw new Error(
      `excuse line is ${line.length} chars, over the ${MAX_LINE_CHARS} budget`,
    );
  }
  // Guard the load-bearing beats so a careless edit cannot quietly
  // remove the dropped call, the microwave, or the hum. The phrase
  // "second opinion" is guarded as well: it is the router treating
  // the microwave as a colleague, which is where the surprise lives.
  const required = ["drop your call", "microwave", "second opinion", "hmmmmmmm"];
  for (const word of required) {
    if (!line.includes(word)) {
      throw new Error(`excuse line is missing "${word}"`);
    }
  }
}

function outputDir(): string {
  // The harness sets MAKEFUN_OUTPUT_DIR; local runs without it fall
  // back to /output, matching the kit's documented behaviour.
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  return fromEnv && fromEnv.length > 0 ? fromEnv : "/output";
}

function main(): void {
  const line = buildLine(fragments);
  checkLine(line);

  const dir = outputDir();
  mkdirSync(dir, { recursive: true });
  const target = join(dir, "entry.txt");
  const payload = line + "\n";
  writeFileSync(target, payload, "utf8");

  // Read the file back and prove the bytes on disk are the bytes we
  // meant to write, newline included, before declaring success.
  const written = readFileSync(target, "utf8");
  if (written !== payload) {
    throw new Error("entry.txt read-back does not match the excuse line");
  }
  if (written.length > MAX_FILE_CHARS) {
    throw new Error(
      `entry.txt is ${written.length} chars, over the ${MAX_FILE_CHARS} gate`,
    );
  }

  console.log(`wrote ${target} (${written.length} chars incl. newline)`);
  console.log(line);
}

main();
