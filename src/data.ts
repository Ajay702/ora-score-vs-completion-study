import runsRaw from "../results/runs.jsonl?raw";
import calibrationJson from "../results/calibration.json";
import scoresJson from "../results/scores.json";
import { parseJsonl } from "@/lib/study/study";
import type { CheckResult, Fetcher } from "@/lib/study/types";

export const RUNS_RAW = runsRaw;
export const RUNS = parseJsonl(runsRaw);
export const SCORES = scoresJson as { before: CheckResult[]; after: CheckResult[] };
export const CALIBRATION = calibrationJson as {
  agree: number;
  total: number;
  rows: { task: string; answer: string; human: boolean; grader: boolean; agrees: boolean; note: string; rationale: string }[];
};

/** Same contract as harness/fs-fetcher.ts, over HTTP from /public/sites. */
export const httpFetcher: Fetcher = async (variant, path) => {
  const clean = path.split("?")[0];
  const url = /\.(txt|xml|json)$/.test(clean)
    ? `/sites/${variant}${clean}`
    : `/sites/${variant}${clean === "/" ? "" : clean}/index.html`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) return null;
  const body = await res.text();
  // the dev server answers unknown paths with the app shell; treat that as a 404
  if (body.includes('<div id="root">')) return null;
  return body;
};
