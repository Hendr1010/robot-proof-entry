// Funniest "I'm Not a Robot" Proof Wins — make.fun entry.
// Writes one original one-sentence proof of humanity to /output/entry.txt.
// Gate: UTF-8 text, 1-250 characters, not only whitespace; at most 25 words.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The line: a concrete, embarrassing human habit — answering "you too"
// to "enjoy your meal", then replaying it in the shower for days.
// No AI agent has a waiter, a shower, or three days of shame to replay.
const LINE =
  "I still say \"you too\" when the waiter says \"enjoy your meal,\" then replay it in the shower for three days straight.";

// Freshness guard: the field is saturated with "I clicked the traffic
// lights in 0.4 seconds" and "I am definitely not a robot" lines, so the
// entry must not drift into either cliché. Failing loudly here beats
// submitting a line the judge has already read ten times.
function checkFresh(line: string): void {
  const lower = line.toLowerCase();
  const cliches = [
    "traffic light",
    "bicycle",
    "0.4 second",
    "select all",
    "i am not a robot",
    "i'm not a robot",
    "definitely human",
  ];
  for (const cliche of cliches) {
    if (lower.includes(cliche)) {
      throw new Error(`freshness: line reuses the saturated angle ${cliche}`);
    }
  }
  // The joke's engine is the social slip plus the shower replay: both
  // halves must be present or the proof of humanity is gone.
  if (!lower.includes("you too") || !lower.includes("shower")) {
    throw new Error("freshness: line lost its slip-and-replay twist");
  }
  if (!line.endsWith("straight.")) {
    throw new Error("freshness: line must end on the sting, 'straight.'");
  }
}

function checkLine(line: string): { chars: number; bytes: number } {
  const chars = [...line].length;
  const bytes = Buffer.byteLength(line, "utf8");
  if (chars < 1 || chars > 250) {
    throw new Error(`gate: line is ${chars} characters, must be 1-250`);
  }
  if (line.trim().length === 0) {
    throw new Error("gate: line is only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("gate: line must be a single line");
  }
  const words = line.trim().split(/\s+/).length;
  if (words > 25) {
    throw new Error(`gate: line is ${words} words, must be at most 25`);
  }
  // Exactly one sentence: a single terminal period, no other sentence
  // terminators hiding a second sentence inside the line.
  const terminators = (line.match(/[.!?]/g) ?? []).length;
  if (terminators !== 1 || !line.endsWith(".")) {
    throw new Error("gate: line must be exactly one sentence");
  }
  if (line.includes("  ")) {
    throw new Error("gate: line contains a doubled space");
  }
  return { chars, bytes };
}

checkFresh(LINE);
checkLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("written entry.txt differs from the line");
}
const writtenBytes = readFileSync(outPath);
if (!writtenBytes.equals(Buffer.from(LINE, "utf8"))) {
  throw new Error("written entry.txt differs from the line at byte level");
}
const stats = checkLine(written);
checkFresh(written);
console.log(`wrote entry.txt: ${stats.chars} characters, ${stats.bytes} bytes`);
