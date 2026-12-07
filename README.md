# Score vs completion: a before/after study for Ora

A small, reproducible study that asks one question: when a site applies the fixes an agent-readiness scan
recommends, does an agent actually finish the task more often? It also checks whether the agent gets the
answer right, how many steps it takes and what each correct answer costs.

Unofficial demo built from public information. Not affiliated with Ora. "Paylark" is a fictional company.

## The problem

Ora's score measures properties of a site, not task completion. A public critique the day after launch makes
that point ([digidai.github.io](https://digidai.github.io/2026/12/03/assaf-elovic-ora-agent-ready-completion-test/)):
"A cheaper agent that cannot complete the task is not an improvement." Ora's own careers page names the core test
as "Did the agent finish?" ([ora.ai/careers](https://ora.ai/careers)). But score pages such as
[ora.ai/score/ora.ai](https://ora.ai/score/ora.ai) show a journey replay with no final answer and no pass/fail.
Nothing public ties a score change to a completion change.

## What the demo shows

- `public/sites/before` and `public/sites/after`: the same SaaS site, with and without the fixes (real links,
  prices in server HTML, llms.txt, sitemap, JSON-LD, OpenAPI).
- Three frozen tasks (find the monthly Team price, find the signup URL, find the API reference), 20 seeded runs per
  task per version, each final answer graded against a written key.
- The report page: score 21 → 100, completion 30/60 → 60/60, cost per correct completion $0.0213 → $0.0067.
- What it says plainly: the API docs task was already 20/20 (only steps went down), and **50 of the 79 score
  points came from things the agent never read** (llms.txt, sitemap, robots, OpenAPI, JSON-LD).
- Every run has a trace (fetches, the links it weighed, the answer, the grader's reason). Raw data: `results/runs.jsonl`.
- A button re-runs all 120 runs in the browser and checks them against the JSONL (120/120 match).

## Run it

```
npm install && npm run dev
```

`npm run study` regenerates `results/runs.jsonl` and `results/scores.json`. `npm run calibrate` checks the grader
against hand labels in `harness/labels.jsonl` (15/16 agree; the miss is "USD 49" written without a $ sign).
`npx tsx fixtures/build-sites.ts` rebuilds the two fixture sites.

## How it would plug into Ora

- Swap the local checks (`src/lib/study/checks.ts`) for `/api/scan` results once both variants are deployed.
- Swap the reference agent (`src/lib/study/agent.ts`) for a journey run or one fixed LLM. The runner, answer
  keys, grader and report don't change.
- On score pages: show the final answer and a graded verdict next to each replay, plus "score moved, completion
  didn't" when that happens.

## Honest limits

- The agent is a seeded, rule-based stand-in for an LLM (reads raw HTML, no JavaScript, samples links by relevance)
  so the study runs offline with no key. An LLM that reads llms.txt or runs JS would credit different fixes.
- The score is a local stand-in modelled on the fixes Ora recommends, not Ora's scanner.
- Tokens are estimated (characters ÷ 4) and priced at a fixed $3 / $15 per million tokens.
- One site, three tasks, 20 runs each. It shows the method; it doesn't generalise to the web.

MIT licensed.
