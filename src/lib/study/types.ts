export type Variant = "before" | "after";
export type TaskId = "pricing" | "signup" | "docs";

/** Returns the raw body for a site path, or null for 404. */
export type Fetcher = (variant: Variant, path: string) => Promise<string | null>;

export interface LinkChoice {
  text: string;
  href: string;
  relevance: number;
  p: number;
}

export interface Step {
  n: number;
  action: "fetch" | "answer";
  url: string;
  title?: string;
  status?: 200 | 404;
  note: string;
  /** Top link options at this step with the sampling probability the agent gave each. */
  options?: LinkChoice[];
  tokensIn: number;
  tokensOut: number;
}

export interface Grade {
  correct: boolean;
  rationale: string;
}

export interface RunRecord {
  id: string;
  variant: Variant;
  task: TaskId;
  trial: number;
  seed: number;
  agent: string;
  steps: Step[];
  answer: string;
  grade: Grade;
  tokensIn: number;
  tokensOut: number;
  costUsd: number;
}

export interface Check {
  id: string;
  layer: string;
  label: string;
  points: number;
}

export interface CheckResult extends Check {
  earned: number;
  detail: string;
}
