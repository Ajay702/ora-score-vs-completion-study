import { runAgent } from "./agent";
import { seedFor } from "./rng";
import { TASKS } from "./tasks";
import type { Fetcher, RunRecord, TaskId, Variant } from "./types";

export const TRIALS = 20;
export const VARIANTS: Variant[] = ["before", "after"];

export async function runStudy(fetcher: Fetcher, onRun?: (r: RunRecord, done: number, total: number) => void) {
  const runs: RunRecord[] = [];
  const total = TASKS.length * VARIANTS.length * TRIALS;
  for (const task of TASKS) {
    for (const variant of VARIANTS) {
      for (let trial = 1; trial <= TRIALS; trial++) {
        const r = await runAgent(task, variant, trial, seedFor(task.id, trial), fetcher);
        runs.push(r);
        onRun?.(r, runs.length, total);
      }
    }
  }
  return runs;
}

export interface Cell {
  n: number;
  correct: number;
  medianSteps: number;
  totalCost: number;
  costPerCorrect: number | null;
}

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

export function summarise(runs: RunRecord[], variant: Variant, task?: TaskId): Cell {
  const rs = runs.filter((r) => r.variant === variant && (!task || r.task === task));
  const correct = rs.filter((r) => r.grade.correct).length;
  const totalCost = rs.reduce((s, r) => s + r.costUsd, 0);
  return {
    n: rs.length,
    correct,
    medianSteps: rs.length ? median(rs.map((r) => r.steps.length)) : 0,
    totalCost,
    costPerCorrect: correct ? totalCost / correct : null,
  };
}

export function parseJsonl(text: string): RunRecord[] {
  return text.split("\n").filter((l) => l.trim()).map((l) => JSON.parse(l) as RunRecord);
}
