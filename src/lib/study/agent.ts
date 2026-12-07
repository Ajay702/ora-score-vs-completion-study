/**
 * Reference agent: a seeded, rule-based stand-in for an LLM browse agent, so the study runs
 * offline with no API key. It is fixed for every run:
 *
 *  - reads raw server HTML only (no JavaScript), like a fetch/markdown tool
 *  - starts at the homepage, never reads llms.txt, sitemap or robots on its own
 *  - ranks links by word overlap with the task and samples one (softmax, temperature 0.4)
 *  - answers as soon as a page states the answer plainly; when it only finds a doubtful
 *    candidate it accepts it with probability 0.6 (the "confident but wrong" failure)
 *  - budget: 10 tool calls (fetches + the final answer)
 *
 * Token counts are estimated as characters / 4 of everything in the context window, which
 * grows each step. Cost uses a fixed list price (see PRICE below).
 */
import { pageAsContext, parsePage, type Link } from "./html";
import { mulberry32 } from "./rng";
import { SITE_ORIGIN, type Candidate, type Task } from "./tasks";
import type { Fetcher, LinkChoice, RunRecord, Step, Variant } from "./types";

export const AGENT_ID = "reference-agent v1 (seeded rules, T=0.4, budget 10)";
export const PRICE = { inPerM: 3, outPerM: 15, label: "$3 / $15 per million input / output tokens" };
export const MAX_CALLS = 10;
const TEMPERATURE = 0.4;
const ACCEPT_DOUBTFUL = 0.6;
const SYSTEM_PROMPT_CHARS = 1680; // fixed instructions + tool schema
const OUT_TOKENS_FETCH = 45;
const OUT_TOKENS_ANSWER = 70;

const tok = (chars: number) => Math.ceil(chars / 4);

function words(s: string) {
  return new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean));
}

function relevance(link: Link, keywords: string[]) {
  const w = words(`${link.text} ${link.href}`);
  return keywords.filter((k) => w.has(k)).length;
}

function internalPath(href: string): string | null {
  if (href.startsWith(SITE_ORIGIN)) href = href.slice(SITE_ORIGIN.length) || "/";
  if (!href.startsWith("/")) return null;
  return href.split("#")[0];
}

export async function runAgent(task: Task, variant: Variant, trial: number, seed: number, fetcher: Fetcher): Promise<RunRecord> {
  const rand = mulberry32(seed);
  const steps: Step[] = [];
  const visited = new Set<string>();
  const frontier = new Map<string, Link>();
  let contextChars = SYSTEM_PROMPT_CHARS + task.prompt.length;
  let doubtful: Candidate | null = null;
  let answer = "";
  let next = "/";

  const finish = (text: string, note: string) => {
    answer = text;
    steps.push({ n: steps.length + 1, action: "answer", url: "", note, tokensIn: tok(contextChars), tokensOut: OUT_TOKENS_ANSWER });
  };

  while (true) {
    // fetch
    visited.add(next);
    frontier.delete(next);
    const body = await fetcher(variant, next);
    const step: Step = { n: steps.length + 1, action: "fetch", url: next, status: body === null ? 404 : 200, note: "", tokensIn: tok(contextChars), tokensOut: OUT_TOKENS_FETCH };
    steps.push(step);
    if (body === null) {
      step.note = "404";
      contextChars += 40;
    } else {
      const page = parsePage(body);
      step.title = page.title;
      contextChars += pageAsContext(next, page).length;
      for (const l of page.links) {
        const p = internalPath(l.href);
        if (p && !visited.has(p) && !frontier.has(p)) frontier.set(p, l);
      }

      const cand = task.find(page);
      if (cand?.confidence === "high") {
        step.note = `Found it: ${cand.evidence}`;
        finish(cand.answer, "Answered from this page.");
        break;
      }
      if (cand?.confidence === "low" && cand.answer === doubtful?.answer) {
        step.note = "Same doubtful match as before, still looking.";
      } else if (cand?.confidence === "low") {
        if (rand() < ACCEPT_DOUBTFUL) {
          step.note = `Doubtful match, accepted: ${cand.evidence}`;
          finish(cand.answer, "Answered with a doubtful match.");
          break;
        }
        doubtful = cand;
        step.note = `Doubtful match, kept looking: ${cand.evidence}`;
      }

      // choose next link: unvisited links on this page, else anything seen earlier
      const local = page.links.map((l) => internalPath(l.href)).filter((p): p is string => !!p && !visited.has(p));
      const pool = [...new Set(local.length ? local : [...frontier.keys()])];
      if (pool.length === 0 || steps.length >= MAX_CALLS - 1) {
        if (!step.note) step.note = "Nothing useful on this page.";
        break;
      }
      const scored = pool.map((p) => {
        // a page often links the same path twice ("Pricing", "See plans and prices"): use the best text
        const options = [...page.links.filter((l) => internalPath(l.href) === p), ...(frontier.has(p) ? [frontier.get(p)!] : [])];
        const link = options.reduce((best, l) => (relevance(l, task.keywords) > relevance(best, task.keywords) ? l : best));
        const r = relevance(link, task.keywords);
        return { p, link, r, w: Math.exp(r / TEMPERATURE) };
      });
      const total = scored.reduce((s, x) => s + x.w, 0);
      let roll = rand() * total;
      let pick = scored[scored.length - 1];
      for (const x of scored) {
        roll -= x.w;
        if (roll <= 0) {
          pick = x;
          break;
        }
      }
      step.options = scored
        .map<LinkChoice>((x) => ({ text: x.link.text, href: x.p, relevance: x.r, p: x.w / total }))
        .sort((a, b) => b.p - a.p)
        .slice(0, 3);
      if (!step.note) step.note = local.length ? "No answer here." : "Dead end, going back to links seen earlier.";
      step.note += ` Next: "${pick.link.text}" (${pick.p}).`;
      next = pick.p;
    }
    if (steps.length >= MAX_CALLS - 1) break;
  }

  if (!answer) {
    if (doubtful) finish(doubtful.answer, "Out of budget, answered with the doubtful match.");
    else finish("I could not find it on the site.", "Out of budget, gave up.");
  }

  const tokensIn = steps.reduce((s, x) => s + x.tokensIn, 0);
  const tokensOut = steps.reduce((s, x) => s + x.tokensOut, 0);
  return {
    id: `${variant}-${task.id}-${String(trial).padStart(2, "0")}`,
    variant,
    task: task.id,
    trial,
    seed,
    agent: AGENT_ID,
    steps,
    answer,
    grade: task.grade(answer),
    tokensIn,
    tokensOut,
    costUsd: Number(((tokensIn * PRICE.inPerM + tokensOut * PRICE.outPerM) / 1e6).toFixed(6)),
  };
}
