import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ts = require("typescript");
const code = ts.transpileModule(
  readFileSync(
    new URL("../src/features/reports/reportUtils.ts", import.meta.url),
    "utf8",
  ),
  {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ES2022,
    },
  },
).outputText;
const u = await import(
  "data:text/javascript;base64," + Buffer.from(code).toString("base64")
);
test("uses the Argentinian day independently of browser timezone", () => {
  assert.equal(
    u.todayArgentina(new Date("2026-12-07T01:00:00Z")),
    "2026-12-06",
  );
  assert.deepEqual(u.presetPeriod(7, "2026-12-07"), {
    dateFrom: "2026-12-01",
    dateTo: "2026-12-07",
    groupBy: "day",
  });
});
test("rejects reversed, future, invalid or excessively long ranges", () => {
  const period = {
    dateFrom: "2026-12-01",
    dateTo: "2026-12-07",
    groupBy: "day",
  };
  assert.equal(u.validPeriod(period, "2026-12-07"), true);
  for (const change of [
    { dateFrom: "2026-02-30" },
    { dateFrom: "2026-12-08" },
    { dateTo: "2026-12-08" },
    { dateFrom: "2025-01-01" },
  ])
    assert.equal(u.validPeriod({ ...period, ...change }, "2026-12-07"), false);
});
test("avoids divide by zero and misleading growth rates", () => {
  assert.equal(u.percentage(0, 0), null);
  assert.equal(u.changePercentage(10, 0), null);
  assert.equal(u.changePercentage(12, 10), 20);
  assert.equal(u.percentage(1, 4), 25);
});
test("escapes CSV formulas and quotes", () => {
  assert.equal(u.csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(u.csvCell("a;b"), '"a;b"');
  assert.equal(u.csvCell(12.5), '"12,5"');
  assert.equal(u.csvCell(null), '""');
});
test("formats timestamps in Argentina with an explicit 24-hour clock", () => {
  const formatted = u.formatReportTimestamp("2026-12-07T16:36:37Z");
  assert.match(formatted, /07\/12\/2026/);
  assert.match(formatted, /13:36:37/);
  assert.match(u.formatReportTimestamp("2026-12-08T03:00:00Z"), /00:00:00/);
  assert.equal(u.formatReportTimestamp("invalid"), "Fecha no disponible");
});
const utilUrl =
  "data:text/javascript;base64," + Buffer.from(code).toString("base64");
const printCode = ts
  .transpileModule(
    readFileSync(
      new URL("../src/features/reports/reportPrint.ts", import.meta.url),
      "utf8",
    ),
    {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    },
  )
  .outputText.replace('"./reportUtils"', JSON.stringify(utilUrl));
const { buildReportPrintHtml } = await import(
  "data:text/javascript;base64," + Buffer.from(printCode).toString("base64")
);
const summary = {
  total: 1,
  pending: 0,
  preparing: 0,
  ready: 0,
  delivered: 1,
  cancelled: 0,
  estimatedKnownSubtotal: "120.50",
  ordersWithUnknownPrice: 0,
  ordersWithoutEstimate: 0,
};
const report = {
  period: { dateFrom: "2026-12-07", dateTo: "2026-12-07", groupBy: "day" },
  previousPeriod: { dateFrom: "2026-12-06", dateTo: "2026-12-06" },
  generatedAt: "2026-12-07T16:36:37Z",
  current: summary,
  previous: summary,
  series: [{ ...summary, date: "2026-12-07" }],
  products: [
    { listingId: null, name: "<script>alert(1)</script>", units: 1, orders: 1 },
  ],
  inventory: {
    active: 1,
    inactive: 0,
    available: 1,
    low: 0,
    out: 0,
    units: 10,
  },
  movements: [],
  preparation: { averageMinutes: null, samples: 0 },
};
test("builds a printable report without interpreting untrusted catalog or pharmacy text", () => {
  const html = buildReportPrintHtml(report, "<img src=x onerror=alert(1)>");
  assert.match(html, /13:36:37/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /&lt;img src=x onerror=alert\(1\)&gt;/);
  assert.doesNotMatch(html, /<script>|<img src=x/);
  assert.equal((html.match(/class="page"/g) || []).length, 3);
  assert.match(html, /aria-label="Evolución de pedidos"/);
});
