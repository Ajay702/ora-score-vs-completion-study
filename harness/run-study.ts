/**
 * Runs the frozen study: 3 tasks x 2 variants x 20 trials with the reference agent,
 * grades every answer against the answer key and writes:
 *   results/runs.jsonl    one line per run, with the full trace
 *   results/scores.json   readiness checks for both variants
 * Usage: npm run study
 */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { runChecks, scoreOf } from "../src/lib/study/checks";
import { runStudy, summarise } from "../src/lib/study/study";
import { TASKS } from "../src/lib/study/tasks";
import { fsFetcher } from "./fs-fetcher";

const OUT = join(import.meta.dirname, "..", "results");

const runs = await runStudy(fsFetcher);
writeFileSync(join(OUT, "runs.jsonl"), runs.map((r) => JSON.stringify(r)).join("\n") + "\n");

const before = await runChecks("before", fsFetcher);
const after = await runChecks("after", fsFetcher);
writeFileSync(join(OUT, "scores.json"), JSON.stringify({ before, after }, null, 2) + "\n");

console.log(`score ${scoreOf(before)} -> ${scoreOf(after)}`);
for (const t of [...TASKS.map((t) => t.id), undefined]) {
  const b = summarise(runs, "before", t);
  const a = summarise(runs, "after", t);
  const cpc = (c: number | null) => (c === null ? "n/a" : `$${c.toFixed(4)}`);
  console.log(
    `${(t ?? "all").padEnd(8)} ${b.correct}/${b.n} -> ${a.correct}/${a.n}  steps ${b.medianSteps} -> ${a.medianSteps}  cost/correct ${cpc(b.costPerCorrect)} -> ${cpc(a.costPerCorrect)}`,
  );
}
