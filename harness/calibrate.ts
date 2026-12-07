/**
 * Checks the grader against hand-labelled answers (harness/labels.jsonl) and writes
 * results/calibration.json. All three tasks have a single correct value, so grading is
 * rule-based; an LLM judge would only be needed for open free-text tasks.
 * Usage: npm run calibrate
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { taskById } from "../src/lib/study/tasks";
import type { TaskId } from "../src/lib/study/types";

const dir = import.meta.dirname;
const labels = readFileSync(join(dir, "labels.jsonl"), "utf8")
  .split("\n")
  .filter(Boolean)
  .map((l) => JSON.parse(l) as { task: TaskId; answer: string; human: boolean; note: string });

const rows = labels.map((l) => {
  const g = taskById(l.task).grade(l.answer);
  return { ...l, grader: g.correct, agrees: g.correct === l.human, rationale: g.rationale };
});
const agree = rows.filter((r) => r.agrees).length;
writeFileSync(join(dir, "..", "results", "calibration.json"), JSON.stringify({ agree, total: rows.length, rows }, null, 2) + "\n");
console.log(`grader agrees with ${agree}/${rows.length} hand labels`);
for (const r of rows.filter((x) => !x.agrees)) console.log("  disagree:", r.task, JSON.stringify(r.answer), "human", r.human, "grader", r.grader);
