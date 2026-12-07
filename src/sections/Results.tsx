import { RUNS } from "@/data";
import { PER_TASK } from "@/derived";
import { usd } from "@/lib/utils";
import { Section, Squares } from "./Section";

function outcomes(variant: "before" | "after", task: string) {
  return RUNS.filter((r) => r.variant === variant && r.task === task).map((r) => r.grade.correct);
}

function verdict(row: (typeof PER_TASK)[number]) {
  const { before: b, after: a } = row;
  if (a.correct > b.correct) return `Completion up ${b.correct}/${b.n} to ${a.correct}/${a.n}.`;
  if (a.correct === b.correct) return `Completion did not move. The fix only changed the path: median steps ${b.medianSteps} to ${a.medianSteps}.`;
  return `Completion went down.`;
}

export function Results() {
  const flat = PER_TASK.filter((r) => r.after.correct === r.before.correct);
  return (
    <Section
      id="results"
      step="3. The result"
      title={`Completion rose on ${PER_TASK.length - flat.length} of ${PER_TASK.length} tasks${flat.length ? `; ${flat.map((f) => `“${f.task.title}”`).join(", ")} did not move` : ""}`}
      lead="Same agent, same prompt, same seeds in both versions. A run counts only if its final answer matches the key. Steps include the final answer."
    >
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper text-[11px] uppercase tracking-wide text-faint">
            <tr>
              <th className="px-5 py-2.5 font-medium">Task</th>
              <th className="px-3 py-2.5 font-medium">Before</th>
              <th className="px-3 py-2.5 font-medium">After</th>
              <th className="px-3 py-2.5 text-right font-medium">Median steps</th>
              <th className="px-5 py-2.5 text-right font-medium">Cost per correct</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {PER_TASK.map((row) => (
              <tr key={row.task.id} className="align-top">
                <td className="px-5 py-4">
                  <p className="font-medium">{row.task.title}</p>
                  <p className="mt-1 max-w-[260px] text-muted">{verdict(row)}</p>
                </td>
                <td className="px-3 py-4">
                  <p className="mb-2 tabular font-medium">
                    {row.before.correct}/{row.before.n}
                  </p>
                  <Squares outcomes={outcomes("before", row.task.id)} />
                </td>
                <td className="px-3 py-4">
                  <p className="mb-2 tabular font-medium">
                    {row.after.correct}/{row.after.n}
                  </p>
                  <Squares outcomes={outcomes("after", row.task.id)} />
                </td>
                <td className="whitespace-nowrap px-3 py-4 text-right tabular">
                  {row.before.medianSteps} → {row.after.medianSteps}
                </td>
                <td className="whitespace-nowrap px-5 py-4 text-right tabular">
                  {usd(row.before.costPerCorrect)} → {usd(row.after.costPerCorrect)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 flex items-center gap-4 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] bg-pass" /> correct
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-[2px] border border-fail/70 bg-fail-soft" /> wrong or gave up
        </span>
        <span>One square per run, trial 1 to 20.</span>
      </p>
    </Section>
  );
}
