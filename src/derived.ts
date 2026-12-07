import { RUNS, SCORES } from "@/data";
import { scoreOf } from "@/lib/study/checks";
import { summarise } from "@/lib/study/study";
import { TASKS } from "@/lib/study/tasks";

export const SCORE = { before: scoreOf(SCORES.before), after: scoreOf(SCORES.after) };

export const PER_TASK = TASKS.map((t) => ({
  task: t,
  before: summarise(RUNS, "before", t.id),
  after: summarise(RUNS, "after", t.id),
}));

export const OVERALL = { before: summarise(RUNS, "before"), after: summarise(RUNS, "after") };

export const RESULTS_SUMMARY = { total: RUNS.length, perCell: RUNS.length / (TASKS.length * 2) };

/** Every path any agent run fetched, across all 120 runs. */
export const FETCHED = new Set(RUNS.flatMap((r) => r.steps.filter((s) => s.action === "fetch").map((s) => s.url)));

/** How each check could reach the agent, measured against the traces. */
const READ_PATH: Record<string, { file?: string; how: string }> = {
  "llms-txt-exists": { file: "/llms.txt", how: "file" },
  "sitemap-key-pages": { file: "/sitemap.xml", how: "file" },
  "robots-allows-agents": { file: "/robots.txt", how: "file" },
  "openapi-spec": { file: "/openapi.json", how: "file" },
  "org-structured-data": { how: "script" },
  "machine-readable-pricing": { how: "script" },
  "primary-actions-are-links": { how: "page" },
  "content-without-js": { how: "page" },
  "descriptive-link-text": { how: "page" },
};

export const CHECK_REACH = SCORES.after.map((a) => {
  const b = SCORES.before.find((x) => x.id === a.id)!;
  const path = READ_PATH[a.id];
  let read: boolean;
  let evidence: string;
  if (path.how === "file") {
    read = FETCHED.has(path.file!);
    evidence = read ? `${path.file} was requested` : `${path.file} requested in 0 of ${RUNS.length} runs`;
  } else if (path.how === "script") {
    read = false;
    evidence = "JSON-LD sits in a <script> tag, which the agent's page reader drops";
  } else {
    read = true;
    evidence = "Changes the text and links the agent reads on every page";
  }
  return { ...a, gain: a.earned - b.earned, before: b.earned, read, evidence };
});

export const UNREAD_GAIN = CHECK_REACH.filter((c) => !c.read).reduce((s, c) => s + c.gain, 0);
export const TOTAL_GAIN = SCORE.after - SCORE.before;
