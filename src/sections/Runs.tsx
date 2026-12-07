import { AnimatePresence, motion } from "motion/react";
import { CircleCheck, CircleX } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RUNS } from "@/data";
import { TASKS } from "@/lib/study/tasks";
import type { RunRecord, TaskId } from "@/lib/study/types";
import { cn, usd } from "@/lib/utils";
import { Section } from "./Section";

function RunGrid({ runs, selected, onSelect }: { runs: RunRecord[]; selected: string; onSelect: (id: string) => void }) {
  return (
    <div className="grid grid-cols-10 gap-1.5">
      {runs.map((r) => (
        <button
          key={r.id}
          onClick={() => onSelect(r.id)}
          title={`Trial ${r.trial}: ${r.grade.correct ? "correct" : "wrong"}`}
          className={cn(
            "h-8 cursor-pointer rounded text-xs tabular transition-colors",
            r.grade.correct ? "bg-pass-soft text-pass hover:bg-pass/15" : "bg-fail-soft text-fail hover:bg-fail/15",
            selected === r.id && "ring-2 ring-ink ring-offset-1",
          )}
        >
          {r.trial}
        </button>
      ))}
    </div>
  );
}

function Trace({ run }: { run: RunRecord }) {
  const task = TASKS.find((t) => t.id === run.task)!;
  return (
    <div className="rounded-lg border border-line bg-surface">
      <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4">
        <div>
          <p className="font-mono text-[13px] text-faint">{run.id}</p>
          <p className="mt-1 text-sm text-muted">{task.prompt}</p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1 text-sm font-medium",
            run.grade.correct ? "bg-pass-soft text-pass" : "bg-fail-soft text-fail",
          )}
        >
          {run.grade.correct ? <CircleCheck className="size-4" /> : <CircleX className="size-4" />}
          {run.grade.correct ? "Completed" : "Failed"}
        </span>
      </div>

      <ol className="max-h-[260px] divide-y divide-line overflow-y-auto">
        {run.steps.map((s) => (
          <li key={s.n} className="grid grid-cols-[28px_1fr] gap-2 px-5 py-2.5 text-sm">
            <span className="tabular text-faint">{s.n}</span>
            <div>
              {s.action === "fetch" ? (
                <p>
                  <span className="text-muted">fetch </span>
                  <span className="font-mono text-[13px]">{s.url}</span>
                  {s.status === 404 && <span className="ml-2 text-fail">404</span>}
                </p>
              ) : (
                <p className="font-medium">answer</p>
              )}
              <p className="text-muted">{s.note}</p>
              {s.options && (
                <p className="mt-1 font-mono text-[12px] text-faint">
                  {s.options.map((o) => `${o.href} ${Math.round(o.p * 100)}%`).join("   ")}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>

      <div className="space-y-2 border-t border-line bg-paper px-5 py-4 text-sm">
        <p>
          <span className="text-muted">Final answer: </span>
          <span className="font-medium">{run.answer}</span>
        </p>
        <p>
          <span className="text-muted">Grader: </span>
          {run.grade.rationale}
        </p>
        <p className="tabular text-muted">
          {run.steps.length} steps · {run.tokensIn.toLocaleString()} in / {run.tokensOut.toLocaleString()} out tokens · {usd(run.costUsd)}
        </p>
      </div>
    </div>
  );
}

export function Runs() {
  const [task, setTask] = useState<TaskId>("pricing");
  const [selected, setSelected] = useState("before-pricing-01");
  const run = RUNS.find((r) => r.id === selected)!;

  const changeTask = (t: string) => {
    setTask(t as TaskId);
    setSelected(`before-${t}-01`);
  };

  return (
    <Section
      id="runs"
      step="5. Every run"
      title="Each number above links back to a trace, an answer and a grade"
      lead="Pick a run to see what the agent fetched, which links it weighed, what it answered and why the grader marked it."
    >
      <Tabs value={task} onValueChange={changeTask}>
        <TabsList>
          {TASKS.map((t) => (
            <TabsTrigger key={t.id} value={t.id}>
              {t.title}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="mt-6 grid grid-cols-[360px_1fr] gap-8">
        <div className="space-y-6">
          {(["before", "after"] as const).map((v) => {
            const rs = RUNS.filter((r) => r.task === task && r.variant === v);
            return (
              <div key={v}>
                <p className="mb-2 flex justify-between text-sm">
                  <span className="font-medium">{v === "before" ? "Before" : "After"}</span>
                  <span className="tabular text-muted">
                    {rs.filter((r) => r.grade.correct).length}/{rs.length} correct
                  </span>
                </p>
                <RunGrid runs={rs} selected={selected} onSelect={setSelected} />
              </div>
            );
          })}
          <p className="text-sm text-muted">
            Answer key: <span className="font-mono text-[13px] text-ink">{TASKS.find((t) => t.id === task)!.key}</span>
          </p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={run.id} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
            <Trace run={run} />
          </motion.div>
        </AnimatePresence>
      </div>
    </Section>
  );
}
