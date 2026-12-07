import { Check, Minus } from "lucide-react";
import { CHECK_REACH, SCORE } from "@/derived";
import { Section } from "./Section";

export function Changes() {
  return (
    <Section
      id="changes"
      step="2. The two versions"
      title={`The fixes take the readiness score from ${SCORE.before} to ${SCORE.after}`}
      lead={
        <>
          Paylark is a made-up invoicing API company. Both versions have the same prices, pages and copy; only the structure changes. Ora's scanner can't reach a
          local fixture, so the score comes from our own checks, modelled on the fixes Ora recommends.
        </>
      }
    >
      <div className="overflow-hidden rounded-lg border border-line bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-paper text-[11px] uppercase tracking-wide text-faint">
            <tr>
              <th className="px-5 py-2.5 font-medium">Check</th>
              <th className="px-3 py-2.5 font-medium">Layer</th>
              <th className="px-3 py-2.5 font-medium">What the fix does</th>
              <th className="px-3 py-2.5 text-right font-medium">Before</th>
              <th className="px-5 py-2.5 text-right font-medium">After</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {CHECK_REACH.map((c) => (
              <tr key={c.id}>
                <td className="px-5 py-2.5 font-medium">{c.label}</td>
                <td className="px-3 py-2.5 text-muted">{c.layer}</td>
                <td className="px-3 py-2.5 text-muted">{c.detail}</td>
                <td className="px-3 py-2.5 text-right tabular text-muted">
                  {c.before}/{c.points}
                </td>
                <td className="px-5 py-2.5 text-right tabular">
                  <span className="inline-flex items-center gap-1.5">
                    {c.earned === c.points ? <Check className="size-3.5 text-pass" /> : <Minus className="size-3.5 text-faint" />}
                    {c.earned}/{c.points}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
