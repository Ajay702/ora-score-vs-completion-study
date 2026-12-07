import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Fetcher } from "../src/lib/study/types";

const SITES = join(import.meta.dirname, "..", "public", "sites");

/** Serves the fixture files the way a static host would: /pricing -> pricing/index.html. */
export const fsFetcher: Fetcher = async (variant, path) => {
  const clean = path.split("?")[0];
  const file = /\.(txt|xml|json)$/.test(clean) ? join(SITES, variant, clean) : join(SITES, variant, clean, "index.html");
  return existsSync(file) ? readFileSync(file, "utf8") : null;
};
