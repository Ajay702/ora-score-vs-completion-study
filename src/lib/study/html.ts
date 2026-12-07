// What a fetch-based agent "sees": raw server HTML, scripts never executed.

export interface Link {
  href: string;
  text: string;
}

export interface ParsedPage {
  title: string;
  lines: string[];
  links: Link[];
}

const ENTITIES: Record<string, string> = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&nbsp;": " " };

function decode(s: string) {
  return s.replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (m) => ENTITIES[m] ?? m);
}

function stripTags(s: string) {
  return decode(s.replace(/<[^>]+>/g, "")).replace(/\s+/g, " ").trim();
}

export function parsePage(html: string): ParsedPage {
  const title = stripTags(/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "");
  const body = html
    .replace(/<head>[\s\S]*?<\/head>/i, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "");

  const links: Link[] = [];
  const re = /<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi;
  for (let m = re.exec(body); m; m = re.exec(body)) {
    links.push({ href: m[1], text: stripTags(m[2]) });
  }

  const blocky = body
    .replace(/<\/(p|div|tr|h[1-6]|li|header|footer|section|nav|ul|table|thead|tbody|form|label)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/t[dh]>/gi, " ");
  const lines = blocky
    .split("\n")
    .map(stripTags)
    .filter(Boolean);

  return { title, lines, links };
}

/** Text an agent's context window receives for one page. */
export function pageAsContext(url: string, p: ParsedPage) {
  return [`URL: ${url}`, `Title: ${p.title}`, ...p.lines, "Links:", ...p.links.map((l) => `[${l.text}](${l.href})`)].join("\n");
}
