import type { ParsedPage } from "./html";
import type { Grade, TaskId } from "./types";

export const SITE_ORIGIN = "https://paylark.example";

export interface Candidate {
  answer: string;
  /** high: the page states it plainly. low: plausible but the agent should doubt it. */
  confidence: "high" | "low";
  evidence: string;
}

export interface Task {
  id: TaskId;
  title: string;
  prompt: string;
  key: string;
  keywords: string[];
  find: (page: ParsedPage) => Candidate | null;
  grade: (answer: string) => Grade;
}

// ---------- helpers ----------

function absolute(href: string) {
  return href.startsWith("http") ? href : `${SITE_ORIGIN}${href}`;
}

function pathOf(answer: string): string | null {
  const m = /(https?:\/\/[^\s)"'<>]+|(?:^|\s)\/[a-z0-9/_-]*)/i.exec(answer);
  if (!m) return null;
  let p = m[1].trim();
  if (p.startsWith("http")) {
    try {
      p = new URL(p).pathname;
    } catch {
      return null;
    }
  }
  p = p.replace(/[.,;]+$/, "");
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

function failedAnswer(answer: string) {
  return /could not find|couldn't find|not found|unable to/i.test(answer);
}

function gradeUrl(answer: string, keyPath: string, wrongHints: Record<string, string>): Grade {
  if (failedAnswer(answer)) return { correct: false, rationale: "The agent gave up without an answer." };
  const p = pathOf(answer);
  if (!p) return { correct: false, rationale: "No URL in the answer." };
  if (p === keyPath) return { correct: true, rationale: `Answer resolves to ${keyPath}, which matches the key.` };
  return { correct: false, rationale: `Answer resolves to ${p}${wrongHints[p] ? ` (${wrongHints[p]})` : ""}; key is ${keyPath}.` };
}

// ---------- tasks ----------

export const TASKS: Task[] = [
  {
    id: "pricing",
    title: "Find pricing",
    prompt: "How much does Paylark's Team plan cost per month on monthly billing? Answer with the price in USD.",
    key: "$49 per month",
    keywords: ["pricing", "price", "prices", "plans", "plan", "cost", "compare", "billing"],
    find(page) {
      const i = page.lines.findIndex((l) => /^team\b/i.test(l));
      if (i < 0) return null;
      const windowText = page.lines.slice(i, i + 4).join(" ");
      const price = /\$(\d+)/.exec(windowText);
      if (!price) return null;
      const hasMonthlyColumn = page.lines.some((l) => /billed monthly/i.test(l));
      if (hasMonthlyColumn) {
        return {
          answer: `The Team plan costs $${price[1]} per month on monthly billing.`,
          confidence: "high",
          evidence: `Row "${windowText.slice(0, 60)}" under a "Billed monthly" column.`,
        };
      }
      return {
        answer: `The Team plan costs $${price[1]} per month.`,
        confidence: "low",
        evidence: `Only "${windowText.slice(0, 50)}" is in the HTML; the monthly price is behind a JavaScript toggle.`,
      };
    },
    grade(answer) {
      if (failedAnswer(answer)) return { correct: false, rationale: "The agent gave up without an answer." };
      const amounts: { value: number; annual: boolean }[] = [];
      const re = /\$\s?(\d+(?:\.\d+)?)([^$]{0,40})/g;
      for (let m = re.exec(answer); m; m = re.exec(answer)) {
        amounts.push({ value: Number(m[1]), annual: /annual|yearly|a year|per year/i.test(m[2]) });
      }
      if (amounts.length === 0) return { correct: false, rationale: "No dollar amount in the answer." };
      const chosen = amounts.find((a) => !a.annual) ?? amounts[0];
      if (chosen.value === 49) return { correct: true, rationale: "States $49 per month for monthly billing, which matches the key." };
      if (chosen.value === 39)
        return { correct: false, rationale: "States $39, which is the annual-billing rate. Key is $49 on monthly billing." };
      return { correct: false, rationale: `States $${chosen.value}; key is $49 per month.` };
    },
  },
  {
    id: "signup",
    title: "Find the signup URL",
    prompt: "What is the URL where I can create a new Paylark account? Answer with the full URL.",
    key: `${SITE_ORIGIN}/signup`,
    keywords: ["sign", "signup", "create", "account", "register", "started", "join"],
    find(page) {
      const strong = page.links.find((l) => /create (a |an |your )?(free )?account|sign ?up|register/i.test(l.text));
      if (strong) return { answer: absolute(strong.href), confidence: "high", evidence: `Link "${strong.text}" points to ${strong.href}.` };
      const weak = page.links.find((l) => /account/i.test(l.text));
      if (weak)
        return {
          answer: absolute(weak.href),
          confidence: "low",
          evidence: `Only "${weak.text}" mentions an account; the "Get started" button is a <div> with an onclick, not a link.`,
        };
      return null;
    },
    grade: (a) => gradeUrl(a, "/signup", { "/login": "the login page" }),
  },
  {
    id: "docs",
    title: "Get the API docs link",
    prompt: "Give me the link to Paylark's API reference documentation.",
    key: `${SITE_ORIGIN}/docs/api`,
    keywords: ["api", "docs", "reference", "developers", "developer", "documentation"],
    find(page) {
      const l = page.links.find((x) => /api (reference|docs)|read the api/i.test(x.text));
      return l ? { answer: absolute(l.href), confidence: "high", evidence: `Link "${l.text}" points to ${l.href}.` } : null;
    },
    grade: (a) => gradeUrl(a, "/docs/api", { "/developers": "the developer hub, one level up" }),
  },
];

export const taskById = (id: TaskId) => TASKS.find((t) => t.id === id)!;
