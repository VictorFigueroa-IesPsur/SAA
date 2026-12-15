import test from "node:test";
import assert from "node:assert/strict";

test("extractor PDF exporta función", async () => {
  const mod = await import("../../src/lib/pdf/extract-pdf.ts");
  assert.equal(typeof mod.extractPdfText, "function");
});
