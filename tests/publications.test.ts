import { test } from "node:test";
import assert from "node:assert/strict";
import { featuredPublications } from "../lib/publications/featured.ts";
import { slugOf } from "../lib/publications/shared.ts";

test("every built-in publication has its own page address", () => {
  const slugs = featuredPublications.map(slugOf);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("hosted PDFs exist", async () => {
  const { existsSync } = await import("node:fs");
  for (const p of featuredPublications) if (p.pdf_url) assert.ok(existsSync(`public${p.pdf_url}`), p.pdf_url);
});
