import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RESULTS_SUMMARY } from "@/derived";
import { Hero } from "@/sections/Hero";
import { Problem } from "@/sections/Problem";
import { Changes } from "@/sections/Changes";
import { Results } from "@/sections/Results";
import { Unread } from "@/sections/Unread";
import { Runs } from "@/sections/Runs";
import { Method } from "@/sections/Method";
import { RUNS_RAW } from "@/data";

function downloadJsonl() {
  const url = URL.createObjectURL(new Blob([RUNS_RAW], { type: "application/jsonl" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "runs.jsonl";
  a.click();
  URL.revokeObjectURL(url);
}

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between px-8">
          <span className="text-sm font-medium">Score vs completion study</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <a href="/sites/before/index.html" target="_blank" rel="noreferrer">
                Before site <ExternalLink />
              </a>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a href="/sites/after/index.html" target="_blank" rel="noreferrer">
                After site <ExternalLink />
              </a>
            </Button>
            <Button variant="outline" size="sm" onClick={downloadJsonl}>
              <Download /> runs.jsonl ({RESULTS_SUMMARY.total} runs)
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1100px] px-8">
        <Hero />
        <Problem />
        <Changes />
        <Results />
        <Unread />
        <Runs />
        <Method />
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto max-w-[1100px] px-8 py-8 text-sm text-muted">
          Unofficial demo built from public information. Not affiliated with or endorsed by Ora. Paylark is a fictional company made
          up for the fixture site.
        </div>
      </footer>
    </div>
  );
}
