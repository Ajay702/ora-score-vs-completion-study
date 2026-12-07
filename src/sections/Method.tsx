import { motion } from "motion/react";
import { CircleAlert, CircleCheck, Loader2, Play } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CALIBRATION, RUNS, httpFetcher } from "@/data";
import { AGENT_ID, MAX_CALLS, PRICE } from "@/lib/study/agent";
import { runStudy } from "@/lib/study/study";
import { Section } from "./Section";

type State =
  | { kind: "idle" }
  | { kind: "running"; done: number; total: number }
  | { kind: "done"; matched: number; total: number; firstDiff?: string }
  | { kind: "error"; message: string };

function Reproduce() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function run() {
    setState({ kind: "running", done: 0, total: RUNS.length });
    try {
      const fresh = await runStudy(httpFetcher, (_r, done, total) => setState({ kind: "running", done, total }));
      const byId = new Map(RUNS.map((r) => [r.id, JSON.stringify(r)]));
      const diffs = fresh.filter((r) => byId.get(r.id) !== JSON.stringify(r));
      setState({ kind: "done", matched: fresh.length - diffs.length, total: fresh.length, firstDiff: diffs[0]?.id });
    } catch (e) {
      setState({ kind: "error", message: e instanceof Error ? e.message : String(e) });
    }
  }

  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <p className="font-medium">Re-run the whole study in this browser</p>
      <p className="mt-1 text-sm text-muted">
        Fetches the two fixture sites over HTTP, runs all {RUNS.length} runs again and compares each trace with the committed runs.jsonl.
      </p>
      <div className="mt-4 flex items-center gap-4">
        <Button onClick={run} disabled={state.kind === "running"}>
          {state.kind === "running" ? <Loader2 className="animate-spin" /> : <Play />}
          {state.kind === "running" ? "Running" : state.kind === "done" ? "Run again" : `Run ${RUNS.length} runs`}
        </Button>
        {state.kind === "running" && (
          <div className="flex flex-1 items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
              <motion.div className="h-full bg-accent" animate={{ width: `${(100 * state.done) / state.total}%` }} transition={{ duration: 0.1 }} />
            </div>
            <span className="text-sm tabular text-muted">
              {state.done}/{state.total}
            </span>
          </div>
        )}
        {state.kind === "done" && (
          <p className={`inline-flex items-center gap-2 text-sm ${state.matched === state.total ? "text-pass" : "text-fail"}`}>
            {state.matched === state.total ? <CircleCheck className="size-4" /> : <CircleAlert className="size-4" />}
            {state.matched}/{state.total} runs match runs.jsonl exactly
            {state.firstDiff && <span className="text-muted">(first difference: {state.firstDiff})</span>}
          </p>
        )}
        {state.kind === "error" && (
          <p className="inline-flex items-center gap-2 text-sm text-fail">
            <CircleAlert className="size-4" /> Could not run: {state.message}
          </p>
        )}
      </div>
    </div>
  );
}

export function Method() {
  const miss = CALIBRATION.rows.find((r) => !r.agrees);
  return (
    <Section id="method" step="6. Method and limits" title="Fixed agent, fixed tasks, a grader checked against hand labels">
      <Reproduce />

      <div className="mt-6 grid grid-cols-3 gap-4 text-sm">
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="font-medium">Agent</p>
          <p className="mt-2 text-muted">
            <span className="font-mono text-[13px] text-ink">{AGENT_ID}</span>. Reads raw HTML without running JavaScript, starts at the homepage, samples links by
            relevance to the task, {MAX_CALLS} tool calls max. A seeded stand-in for an LLM so the study runs offline; the runner takes any agent with the same interface.
          </p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="font-medium">Grader</p>
          <p className="mt-2 text-muted">
            Rules against the answer key, no LLM judge needed for these three tasks. Agrees with {CALIBRATION.agree}/{CALIBRATION.total} hand-labelled answers.
            {miss && <> The miss: “{miss.answer}” is right but has no $ sign. Fix that before grading an LLM agent.</>}
          </p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-5">
          <p className="font-medium">Cost</p>
          <p className="mt-2 text-muted">
            Tokens are estimated as characters ÷ 4 of the growing context at each step, priced at {PRICE.label}. Cost per correct completion divides all spend,
            failed runs included, by correct answers.
          </p>
        </div>
      </div>

      <ul className="mt-6 max-w-[820px] list-disc space-y-1.5 pl-5 text-sm text-muted">
        <li>One fixture site, three tasks, 20 runs each. Enough to show the method, not to generalise to the web.</li>
        <li>An LLM agent that reads llms.txt or runs JavaScript would credit different fixes. The next run should use one model through Ora's journey API or a key.</li>
        <li>The score is our local stand-in. Deploy both versions and the real /api/scan result drops into results/scores.json.</li>
      </ul>
    </Section>
  );
}
