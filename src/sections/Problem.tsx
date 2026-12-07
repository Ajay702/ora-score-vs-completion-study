import { Section } from "./Section";

const SOURCES = [
  {
    quote: "A cheaper agent that cannot complete the task is not an improvement.",
    who: "Public critique, the day after launch",
    href: "https://digidai.github.io/2026/12/03/assaf-elovic-ora-agent-ready-completion-test/",
  },
  {
    quote: "Did the agent finish?",
    who: "Ora careers page, on the core test",
    href: "https://ora.ai/careers",
  },
  {
    quote: "The journey shown on ora.ai/score/ora.ai is from Oct 15, seven weeks older than the scan, with 8 steps and no final answer or verdict.",
    who: "Score page, checked Dec 7",
    href: "https://ora.ai/score/ora.ai",
  },
];

export function Problem() {
  return (
    <Section
      id="problem"
      step="1. The problem"
      title="A score is not a completion rate, and nothing public links the two"
      lead="Score pages show a journey replay but not the agent's answer or a pass/fail. So when a site raises its score, nobody can say whether agents now finish more often. This study measures exactly that."
    >
      <div className="grid grid-cols-3 gap-4">
        {SOURCES.map((s) => (
          <a key={s.href} href={s.href} target="_blank" rel="noreferrer" className="group rounded-lg border border-line bg-surface p-5 no-underline hover:border-line-strong">
            <p className="text-[15px] text-ink">“{s.quote}”</p>
            <p className="mt-3 text-sm text-accent group-hover:underline">{s.who}</p>
          </a>
        ))}
      </div>
    </Section>
  );
}
