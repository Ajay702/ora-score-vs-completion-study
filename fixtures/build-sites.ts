/**
 * Generates the two fixture variants of "Paylark", a fictional invoicing API company.
 *
 *   public/sites/before  – the kind of marketing site agent-readiness scans flag
 *   public/sites/after   – the same site with the usual recommended fixes applied
 *
 * Content (prices, plans, copy) is identical in both variants. Only structure changes.
 * Run: npx tsx fixtures/build-sites.ts
 */
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

type Variant = "before" | "after";
const ROOT = join(import.meta.dirname, "..", "public", "sites");

const PLANS = [
  { name: "Starter", monthly: 0, annual: 0, blurb: "Up to 20 invoices a month, card payments, email support." },
  { name: "Team", monthly: 49, annual: 39, blurb: "Unlimited invoices, 5 seats, bank transfers, approval flows." },
  { name: "Scale", monthly: 199, annual: 159, blurb: "SSO, audit log, 99.95% uptime SLA, dedicated support." },
];

function write(variant: Variant, path: string, body: string) {
  const file = path.endsWith(".txt") || path.endsWith(".xml") || path.endsWith(".json")
    ? join(ROOT, variant, path)
    : join(ROOT, variant, path, "index.html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}

function page(variant: Variant, opts: { title: string; main: string; head?: string }) {
  const header = variant === "before"
    ? `<header class="top">
  <a href="/" class="logo">Paylark</a>
  <div id="mega-menu" data-sections="product,solutions,resources,company"></div>
  <a href="/login">Log in to your account</a>
  <div class="cta" role="button" onclick="location.href='/signup'">Get started</div>
  <script src="/assets/menu.4f1c2a.js" defer></script>
</header>`
    : `<header class="top">
  <a href="/">Paylark home</a>
  <nav aria-label="Main">
    <a href="/product">Product</a>
    <a href="/pricing">Pricing</a>
    <a href="/docs/api">API docs</a>
    <a href="/login">Log in</a>
    <a href="/signup">Create a free account</a>
  </nav>
</header>`;

  const footer = variant === "before"
    ? `<footer>
  <div><h4>Company</h4><a href="/about">About</a> <a href="/careers">Careers</a> <a href="/blog">Blog</a></div>
  <div><h4>Resources</h4><a href="/developers">Developers</a> <a href="/help">Help center</a> <a href="/status">Status</a></div>
  <div><h4>More</h4><a href="/pricing">Plans</a> <a href="/customers">Customers</a> <a href="/contact">Contact</a></div>
  <div><a href="/terms">Terms</a> <a href="/privacy">Privacy</a></div>
</footer>`
    : `<footer>
  <nav aria-label="Footer">
    <a href="/pricing">Pricing</a> <a href="/signup">Create a free account</a> <a href="/docs/api">API reference</a>
    <a href="/developers">Developer hub</a> <a href="/help">Help center</a> <a href="/status">System status</a>
    <a href="/about">About Paylark</a> <a href="/careers">Careers</a> <a href="/blog">Blog</a>
    <a href="/customers">Customer stories</a> <a href="/contact">Contact sales</a>
    <a href="/terms">Terms of service</a> <a href="/privacy">Privacy policy</a>
  </nav>
</footer>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${opts.title}</title>
${opts.head ?? ""}
</head>
<body>
${header}
<main>
${opts.main}
</main>
${footer}
</body>
</html>
`;
}

const orgLd = `<script type="application/ld+json">${JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Paylark",
  url: "https://paylark.example",
  sameAs: ["https://paylark.example/docs/api"],
})}</script>`;

const offerLd = `<script type="application/ld+json">${JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Paylark",
  offers: PLANS.map((p) => ({
    "@type": "Offer",
    name: `${p.name} (billed monthly)`,
    price: p.monthly,
    priceCurrency: "USD",
    priceSpecification: { "@type": "UnitPriceSpecification", price: p.monthly, priceCurrency: "USD", unitText: "MONTH" },
  })),
})}</script>`;

function filler(variant: Variant, path: string, title: string, text: string, extraLinks = "") {
  write(variant, path, page(variant, { title, main: `<h1>${title.split(" | ")[0]}</h1>\n<p>${text}</p>\n${extraLinks}` }));
}

function build(variant: Variant) {
  const b = variant === "before";

  // Home
  write(variant, "/", page(variant, {
    title: b ? "Paylark" : "Paylark – invoicing and payments API",
    head: b ? "" : orgLd,
    main: b
      ? `<h1>Get paid faster.</h1>
<p>Paylark sends invoices, chases late payments and reconciles them with your books, so your finance team can stop copy-pasting between tabs.</p>
<p><a href="/product">Learn more</a> <a href="/product/tour">See how it works</a></p>
<section><h2>Trusted by 2,400 finance teams</h2><p>From two-person agencies to 400-seat logistics companies.</p><a href="/customers">Learn more</a></section>
<section><h2>Built for developers too</h2><p>Every action in the dashboard is available over a REST API.</p><a href="/blog/why-we-built-an-api">Read more</a></section>`
      : `<h1>Paylark – invoicing and payments API</h1>
<p>Paylark sends invoices, chases late payments and reconciles them with your books, so your finance team can stop copy-pasting between tabs.</p>
<p><a href="/product">How Paylark works</a> <a href="/pricing">See plans and prices</a> <a href="/signup">Create a free account</a></p>
<section><h2>Trusted by 2,400 finance teams</h2><p>From two-person agencies to 400-seat logistics companies.</p><a href="/customers">Read customer stories</a></section>
<section><h2>Built for developers too</h2><p>Every action in the dashboard is available over a REST API.</p><a href="/docs/api">Read the API reference</a></section>`,
  }));

  // Pricing
  const pricingMain = b
    ? `<h1>Plans</h1>
<div class="billing-toggle" data-default="annual"><span class="on">Annual</span><span>Monthly</span></div>
<div id="plans">
${PLANS.map((p) => `  <div class="plan"><h3>${p.name}</h3><p class="price">${p.annual === 0 ? "Free" : `$${p.annual}<span>/mo</span>`}</p><p class="note">${p.annual === 0 ? "forever" : "billed annually"}</p><p>${p.blurb}</p></div>`).join("\n")}
</div>
<script>window.__PLANS__=${JSON.stringify(PLANS)};</script>
<script src="/assets/pricing-toggle.9b20e1.js" defer></script>
<p><a href="/pricing/compare">Compare</a> <a href="/contact">Talk to us</a></p>`
    : `<h1>Pricing</h1>
<p>Prices in USD per month. Annual billing is 20% cheaper.</p>
<table>
<thead><tr><th>Plan</th><th>Billed monthly</th><th>Billed annually</th><th>Includes</th></tr></thead>
<tbody>
${PLANS.map((p) => `<tr><td>${p.name}</td><td>${p.monthly === 0 ? "Free" : `$${p.monthly} per month`}</td><td>${p.annual === 0 ? "Free" : `$${p.annual} per month`}</td><td>${p.blurb}</td></tr>`).join("\n")}
</tbody>
</table>
<p><a href="/pricing/compare">Compare every feature by plan</a> <a href="/signup">Create a free account</a> <a href="/contact">Contact sales</a></p>`;
  write(variant, "/pricing", page(variant, { title: b ? "Plans | Paylark" : "Pricing | Paylark", head: b ? "" : offerLd, main: pricingMain }));

  write(variant, "/pricing/compare", page(variant, {
    title: "Compare plans | Paylark",
    main: `<h1>Compare plans</h1>
<table>
<thead><tr><th>Plan</th><th>Billed monthly</th><th>Billed annually</th></tr></thead>
<tbody>
${PLANS.map((p) => `<tr><td>${p.name}</td><td>${p.monthly === 0 ? "Free" : `$${p.monthly} per month`}</td><td>${p.annual === 0 ? "Free" : `$${p.annual} per month`}</td></tr>`).join("\n")}
</tbody>
</table>
<p>All plans include card payments, reminders and CSV export.</p>`,
  }));

  // Auth
  write(variant, "/login", page(variant, {
    title: "Log in | Paylark",
    main: `<h1>Log in</h1>
<form method="post" action="/session"><label>Email <input name="email" type="email"></label><label>Password <input name="password" type="password"></label><button>Log in</button></form>
<p><a href="/reset">Forgot password?</a></p>
<p>New to Paylark? <a href="/signup">Create an account</a></p>`,
  }));
  write(variant, "/signup", page(variant, {
    title: "Create your account | Paylark",
    main: `<h1>Create your Paylark account</h1>
<form method="post" action="/accounts"><label>Work email <input name="email" type="email"></label><label>Company <input name="company"></label><button>Create account</button></form>`,
  }));
  filler(variant, "/reset", "Reset your password | Paylark", "Enter the email you signed up with and we will send a reset link.");

  // Developers
  write(variant, "/developers", page(variant, {
    title: "Developers | Paylark",
    main: `<h1>${b ? "Developers" : "Developer hub"}</h1>
<p>Build on the Paylark API: create invoices, take payments and listen for webhooks.</p>
<ul>
<li><a href="/docs/guides">${b ? "Guides" : "Integration guides"}</a></li>
<li><a href="/docs/api">API reference</a></li>
<li><a href="/docs/sdks">${b ? "SDKs" : "Client libraries (SDKs)"}</a></li>
<li><a href="/changelog">${b ? "What's new" : "API changelog"}</a></li>
</ul>`,
  }));
  write(variant, "/docs/api", page(variant, {
    title: "API reference | Paylark",
    head: b ? "" : `<link rel="alternate" type="application/json" href="/openapi.json" title="OpenAPI spec">`,
    main: `<h1>Paylark API reference</h1>
<p>Base URL: https://api.paylark.example/v2. Authenticate with a bearer token from Settings, API keys.</p>
<h2>Invoices</h2><p>POST /invoices creates an invoice. GET /invoices/{id} returns one.</p>
<h2>Payments</h2><p>GET /payments lists payments, newest first.</p>`,
  }));
  filler(variant, "/docs/guides", "Guides | Paylark", "Step-by-step guides: send your first invoice, take a card payment, sync with your ledger.");
  filler(variant, "/docs/sdks", "SDKs | Paylark", "Official client libraries for Node.js, Python and Go.");
  filler(variant, "/changelog", "Changelog | Paylark", "2026-11-28: webhooks now retry for 72 hours. 2026-11-02: new /payments filters.");

  // Marketing filler
  filler(variant, "/product", "Product | Paylark", "Invoices, reminders, payments and reconciliation in one place.",
    b ? `<p><a href="/product/tour">Take the tour</a> <a href="/customers">Learn more</a></p>`
      : `<p><a href="/product/tour">Take the product tour</a> <a href="/pricing">See plans and prices</a></p>`);
  filler(variant, "/product/tour", "Product tour | Paylark", "Watch an invoice go from draft to paid in under two minutes.",
    b ? `<p><a href="/product">Back</a></p>` : `<p><a href="/product">Back to the product overview</a></p>`);
  filler(variant, "/customers", "Customers | Paylark", "Harbor & Pine cut days-sales-outstanding from 41 to 23 days.",
    b ? `<p><a href="/blog/harbor-and-pine">Read more</a></p>` : `<p><a href="/blog/harbor-and-pine">Read the Harbor &amp; Pine story</a></p>`);
  filler(variant, "/blog", "Blog | Paylark", "Notes on getting paid on time.",
    `<p><a href="/blog/why-we-built-an-api">Why we built an API first</a> <a href="/blog/harbor-and-pine">Harbor &amp; Pine case study</a></p>`);
  filler(variant, "/blog/why-we-built-an-api", "Why we built an API first | Paylark", "Our first customer was a developer, so the API came before the dashboard.");
  filler(variant, "/blog/harbor-and-pine", "Harbor & Pine case study | Paylark", "How a 40-person studio got paid 18 days sooner.");
  filler(variant, "/about", "About | Paylark", "Paylark is a team of 34 in Lisbon and Toronto.");
  filler(variant, "/careers", "Careers | Paylark", "We are hiring a senior backend engineer and a support lead.");
  filler(variant, "/help", "Help center | Paylark", "Answers about invoices, payouts and account settings.",
    b ? `<p><a href="/contact">Contact us</a></p>` : `<p><a href="/contact">Contact support</a></p>`);
  filler(variant, "/status", "Status | Paylark", "All systems operational.");
  filler(variant, "/contact", "Contact | Paylark", "Write to sales@paylark.example or book a call.");
  filler(variant, "/terms", "Terms | Paylark", "Terms of service.");
  filler(variant, "/privacy", "Privacy | Paylark", "Privacy policy.");

  // Discovery files (after only)
  if (!b) {
    write(variant, "/robots.txt", `User-agent: *\nAllow: /\nSitemap: https://paylark.example/sitemap.xml\n`);
    write(variant, "/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", "/pricing", "/pricing/compare", "/signup", "/docs/api", "/developers", "/product"].map((p) => `  <url><loc>https://paylark.example${p}</loc></url>`).join("\n")}
</urlset>
`);
    write(variant, "/llms.txt", `# Paylark

> Invoicing and payments API for small finance teams.

- [Pricing](https://paylark.example/pricing): Starter free, Team $49/month billed monthly, Scale $199/month billed monthly.
- [Create a free account](https://paylark.example/signup)
- [API reference](https://paylark.example/docs/api)
- [OpenAPI spec](https://paylark.example/openapi.json)
`);
    write(variant, "/openapi.json", JSON.stringify({
      openapi: "3.1.0",
      info: { title: "Paylark API", version: "2.0.0" },
      servers: [{ url: "https://api.paylark.example/v2" }],
      paths: {
        "/invoices": { post: { summary: "Create an invoice", responses: { "201": { description: "Created" } } } },
        "/invoices/{id}": { get: { summary: "Get an invoice", parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }], responses: { "200": { description: "OK" } } } },
        "/payments": { get: { summary: "List payments", responses: { "200": { description: "OK" } } } },
      },
    }, null, 2) + "\n");
  }
}

rmSync(ROOT, { recursive: true, force: true });
build("before");
build("after");
console.log("wrote", ROOT);
