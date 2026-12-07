import { ArrowRight } from "lucide-react";
import { OVERALL, RESULTS_SUMMARY, SCORE } from "@/derived";
import { usd } from "@/lib/utils";

function Stat({ label, before, after, note }: { label: string; before: string; after: string; note: string }) {
  return (
    <div className="px-6 py-5">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-2 flex items-center gap-2 text-[28px] font-semibold tracking-tight tabular">
        <span className="text-faint">{before}</span>
        <ArrowRight className="size-5 text-faint" strokeWidth={1.75} />
        <span>{after}</span>
      </p>
      <p className="mt-1 text-sm text-muted">{note}</p>
    </div>
  );
}

export function Hero() {
  return (
    <section className="pb-14 pt-16">
      <h1 className="max-w-[860px] text-[34px] font-semibold leading-[1.2] tracking-tight">
        When a site fixes what Ora flags, does an agent actually finish more tasks?
      </h1>
      <p className="mt-4 max-w-[760px] text-[17px] text-muted">
        A before/after study on one small SaaS site: the same content, with and without the recommended fixes. Three frozen tasks, {RESULTS_SUMMARY.perCell} runs per
        task per version, every final answer graded against a written answer key.
      </p>

      <div className="mt-10 grid grid-cols-3 divide-x divide-line rounded-lg border border-line bg-surface">
        <Stat label="Readiness score (local checks)" before={String(SCORE.before)} after={String(SCORE.after)} note="Out of 100, same rules for both versions" />
        <Stat
          label="Tasks completed correctly"
          before={`${OVERALL.before.correct}/${OVERALL.before.n}`}
          after={`${OVERALL.after.correct}/${OVERALL.after.n}`}
          note="Graded against the answer key"
        />
        <Stat
          label="Cost per correct completion"
          before={usd(OVERALL.before.costPerCorrect)}
          after={usd(OVERALL.after.costPerCorrect)}
          note="All spend, including failed runs"
        />
      </div>
    </section>
  );
}
