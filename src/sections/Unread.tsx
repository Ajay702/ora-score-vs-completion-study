import { CHECK_REACH, TOTAL_GAIN, UNREAD_GAIN } from "@/derived";
import { Section } from "./Section";

export function Unread() {
  const rows = CHECK_REACH.filter((c) => c.gain > 0).sort((a, b) => Number(a.read) - Number(b.read) || b.gain - a.gain);
  return (
    <Section
      id="unread"
      step="4. Where the gain came from"
      title={`${UNREAD_GAIN} of the ${TOTAL_GAIN} score points came from things the agent never read`}
      lead="Every completion gain traces back to fixes that change the page itself: real links and prices in the HTML. Discovery files and structured data raised the score but never reached this agent. That is worth knowing when deciding which checks to weight."
    >
      <div className="grid grid-cols-2 gap-4">
        {[false, true].map((read) => (
          <div key={String(read)} className="rounded-lg border border-line bg-surface">
            <div className="flex items-baseline justify-between border-b border-line px-5 py-3">
              <p className="font-medium">{read ? "Reached the agent" : "Never reached the agent"}</p>
              <p className="text-sm tabular text-muted">+{rows.filter((r) => r.read === read).reduce((s, r) => s + r.gain, 0)} points</p>
            </div>
            <ul className="divide-y divide-line">
              {rows
                .filter((r) => r.read === read)
                .map((r) => (
                  <li key={r.id} className="flex gap-4 px-5 py-3 text-sm">
                    <span className="w-10 shrink-0 tabular text-muted">+{r.gain}</span>
                    <span>
                      <span className="font-medium">{r.label}</span>
                      <span className="block text-muted">{r.evidence}</span>
                    </span>
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </Section>
  );
}
