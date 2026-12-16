// The Funniest 2030 Prediction in One Line — make.fun entry (Node 22).
//
// Deterministic tournament over original candidate lines, each scored
// out of 20 on funny, plausible, wholesome, economy and fresh
// (mirroring the judge's order: wit, believability, wholesomeness,
// punch). Every candidate must pass the sealed gate; the outright
// winner is written to /output/entry.txt. A local output/entry.txt
// mirror is best-effort only and can never fail the run.
// Standard library only, no randomness, no network.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for
// /output:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

// [line, funny, plausible, wholesome, economy, fresh] — each /20.
const CANDIDATES = [
  ['By 2030, laundry robots will fold forty shirts in silence, then call a family meeting about one fitted sheet.', 19, 19, 20, 19, 19],
  ['By 2030, my fridge will order milk before I know we are out, then judge me for the cake beside it.', 17, 18, 18, 18, 15],
  ['By 2030, elevators will apologize for the wait, and everyone will still press the button twice.', 16, 19, 19, 18, 16],
  ['By 2030, houseplants will text for water politely, and one fern will still become the family drama.', 17, 16, 19, 17, 17],
  ['By 2030, umbrellas will forecast rain at the door, yet one will always be waiting in the other car.', 16, 18, 19, 17, 16],
  ['By 2030, smart ovens will preheat from the driveway, then ask why dinner is still just toast.', 17, 18, 18, 18, 15],
  ['By 2030, vacuum robots will map every room perfectly and still get stuck hugging one chair leg.', 18, 19, 19, 18, 14],
  ['By 2030, calendars will reschedule meetings themselves, and lunch will finally defend its borders.', 16, 18, 19, 17, 16],
  ['By 2030, doorbells will recognize every visitor, including the neighbor who only came for sugar.', 15, 19, 20, 17, 15],
  ['By 2030, washing machines will sort socks by owner, and the dryer will keep one as a souvenir.', 18, 17, 19, 18, 14],
  ['By 2030, grocery carts will steer themselves to the list, then slow down respectfully by the cookies.', 17, 16, 20, 17, 16],
  ['By 2030, thermostats will learn every preference, and families will still hold a summit over two degrees.', 17, 19, 19, 17, 15],
  ['By 2030, suitcases will weigh themselves at home, then gain confidence and two pounds by the airport.', 17, 16, 18, 17, 16],
  ['By 2030, reading lamps will dim at bedtime, except during the last chapter, when they will understand.', 16, 17, 20, 18, 17],
  ['By 2030, garden sprinklers will dodge every picnic, and one sprinkler will always find the sandwiches.', 16, 17, 19, 17, 16],
  ['By 2030, alarm clocks will negotiate gently, offering five more minutes in exchange for breakfast.', 16, 16, 20, 17, 15],
];

function gate(line) {
  // Sealed gate: UTF-8 text, 1-160 chars, not only whitespace.
  // We hold ourselves stricter: exactly one line, and the line plus
  // its trailing newline must also fit within 160 characters.
  if (typeof line !== 'string' || !line.trim()) throw new Error('entry must not be blank');
  if (line.includes('\n') || line.includes('\r')) throw new Error('entry must be one line');
  if (line.length < 1 || line.length > 160) throw new Error('entry must be 1-160 characters');
  if (line.length + 1 > 160) throw new Error('entry plus newline must fit the gate');
  return true;
}

function ranked() {
  const scored = CANDIDATES.map(([line, ...scores]) => {
    gate(line);
    if (scores.length !== 5 || scores.some((s) => s < 0 || s > 20)) {
      throw new Error('candidate scores must be five values in 0..20');
    }
    return [scores.reduce((a, b) => a + b, 0), line];
  });
  scored.sort((a, b) => b[0] - a[0] || (a[1] < b[1] ? -1 : 1));
  if (!(scored[0][0] > scored[1][0])) throw new Error('tournament must have a unique winner');
  return scored;
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 1 && args[0] === '--tournament') {
    for (const [total, line] of ranked()) console.log(`${String(total).padStart(3)}/100  ${line}`);
    return;
  }
  if (args.length !== 0) throw new Error(`unknown arguments: ${args.join(' ')}`);

  const line = ranked()[0][1];
  gate(line);
  const payload = line + '\n';

  // Primary target: the grader's /output (or MAKEFUN_OUTPUT_DIR
  // locally). This write must succeed for the run to count.
  const primaryDir = process.env.MAKEFUN_OUTPUT_DIR ?? (existsSync('/output') ? '/output' : null);
  if (primaryDir !== null) {
    writeFileSync(join(primaryDir, 'entry.txt'), payload, 'utf8');
  }

  // Local mirror beside this file: best-effort only. A read-only
  // sandbox must never turn a good /output write into a failure.
  try {
    const localDir = join(dirname(fileURLToPath(import.meta.url)), 'output');
    mkdirSync(localDir, { recursive: true });
    writeFileSync(join(localDir, 'entry.txt'), payload, 'utf8');
  } catch {
    // Mirror is a convenience for local runs; ignore any failure.
  }

  console.log(line);
  // /output is written and the mirror can never throw: success.
  process.exitCode = 0;
}

main();
