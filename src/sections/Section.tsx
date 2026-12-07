import type { ReactNode } from "react";

export function Section({ id, step, title, lead, children }: { id: string; step: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="border-t border-line py-14">
      <p className="mb-2 font-mono text-[13px] text-faint">{step}</p>
      <h2 className="text-[22px] font-semibold tracking-tight">{title}</h2>
      {lead && <p className="mt-2 max-w-[720px] text-muted">{lead}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

export function Squares({ outcomes, size = 9 }: { outcomes: boolean[]; size?: number }) {
  return (
    <div className="flex gap-[2px]" aria-hidden>
      {outcomes.map((ok, i) => (
        <span
          key={i}
          style={{ width: size, height: size }}
          className={ok ? "rounded-[2px] bg-pass" : "rounded-[2px] border border-fail/70 bg-fail-soft"}
        />
      ))}
    </div>
  );
}
