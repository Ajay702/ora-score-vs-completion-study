/**
 * Local readiness checks: a stand-in for Ora's /api/scan, which cannot reach a localhost
 * fixture. Layer names and two check ids (llms-txt-exists, openapi-spec) follow Ora's public
 * agents.md; the rules and weights here are ours, written from the fixes Ora recommends.
 */
import { parsePage } from "./html";
import type { CheckResult, Fetcher, Variant } from "./types";

const stripScripts = (h: string) => h.replace(/<script[\s\S]*?<\/script>/gi, "");
const GENERIC = /^(learn more|read more|click here|more|back|compare|here|talk to us)$/i;

export async function runChecks(variant: Variant, fetcher: Fetcher): Promise<CheckResult[]> {
  const get = (p: string) => fetcher(variant, p);
  const [home, pricing, llms, sitemap, robots, openapi, docs] = await Promise.all(
    ["/", "/pricing", "/llms.txt", "/sitemap.xml", "/robots.txt", "/openapi.json", "/docs/api"].map(get),
  );
  const homeLinks = home ? parsePage(home).links : [];
  const out: CheckResult[] = [];

  out.push({
    id: "llms-txt-exists", layer: "Discovery", label: "llms.txt exists", points: 10,
    earned: llms ? 10 : 0, detail: llms ? "/llms.txt lists pricing, signup and API docs." : "/llms.txt returns 404.",
  });

  const keyPages = ["/pricing", "/signup", "/docs/api"];
  const listed = keyPages.filter((p) => sitemap?.includes(`${p}<`) ?? false);
  out.push({
    id: "sitemap-key-pages", layer: "Discovery", label: "Sitemap lists the key pages", points: 10,
    earned: Math.round((10 * listed.length) / keyPages.length),
    detail: sitemap ? `${listed.length} of 3 key pages listed.` : "/sitemap.xml returns 404.",
  });

  out.push({
    id: "robots-allows-agents", layer: "Access", label: "robots.txt allows agents", points: 5,
    earned: robots && !/Disallow:\s*\/\s*$/m.test(robots) ? 5 : 0, detail: robots ? "Allows all user agents." : "/robots.txt returns 404.",
  });

  const hasOrg = !!home && /"@type":"Organization"/.test(home);
  out.push({
    id: "org-structured-data", layer: "Identity", label: "Organization structured data", points: 10,
    earned: hasOrg ? 10 : 0, detail: hasOrg ? "JSON-LD Organization on the homepage." : "No JSON-LD on the homepage.",
  });

  const linksSpec = !!openapi && !!docs && docs.includes("/openapi.json");
  out.push({
    id: "openapi-spec", layer: "Integration", label: "OpenAPI spec published and linked", points: 10,
    earned: linksSpec ? 10 : 0, detail: linksSpec ? "/openapi.json parses and is linked from the API reference." : "No OpenAPI document.",
  });

  const hasOffer = !!pricing && /"@type":"Offer"/.test(pricing);
  out.push({
    id: "machine-readable-pricing", layer: "Integration", label: "Prices in structured data", points: 5,
    earned: hasOffer ? 5 : 0, detail: hasOffer ? "JSON-LD Offer per plan, monthly price." : "No Offer markup on /pricing.",
  });

  const actions = [
    { name: "pricing", re: /^\/pricing$/ },
    { name: "signup", re: /^\/signup$/ },
    { name: "API docs", re: /^\/(docs\/api|developers)$/ },
  ];
  const found = actions.filter((a) => homeLinks.some((l) => a.re.test(l.href)));
  const missing = actions.filter((a) => !found.includes(a)).map((a) => a.name);
  out.push({
    id: "primary-actions-are-links", layer: "In-agent experience", label: "Main actions are real links", points: 20,
    earned: Math.round((20 * found.length) / actions.length),
    detail: missing.length ? `No <a href> for ${missing.join(", ")} on the homepage (signup is a <div onclick>).` : "Pricing, signup and API docs are <a href> links on the homepage.",
  });

  const staticMonthly = !!pricing && /\$49/.test(stripScripts(pricing));
  out.push({
    id: "content-without-js", layer: "In-agent experience", label: "Key content present without JavaScript", points: 20,
    earned: staticMonthly ? 20 : 0,
    detail: staticMonthly ? "Monthly prices are in the server HTML." : "Monthly prices only appear after a JavaScript toggle.",
  });

  const descriptive = homeLinks.filter((l) => !GENERIC.test(l.text));
  out.push({
    id: "descriptive-link-text", layer: "In-agent experience", label: "Descriptive link text", points: 10,
    earned: homeLinks.length ? Math.round((10 * descriptive.length) / homeLinks.length) : 0,
    detail: `${homeLinks.length - descriptive.length} of ${homeLinks.length} homepage links say things like "Learn more".`,
  });

  return out;
}

export const scoreOf = (checks: CheckResult[]) => checks.reduce((s, c) => s + c.earned, 0);
