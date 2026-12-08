import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = readFileSync(
  new URL("../src/features/admin/catalog/catalogForm.ts", import.meta.url),
  "utf8",
);
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
});
const { productDraft, productBody, changedProduct, catalogError } =
  await import(
    "data:text/javascript;base64," +
      Buffer.from(compiled.outputText).toString("base64")
  );
test("normalizes commercial spelling and preserves leading zero barcode", () => {
  const body = productBody(
    {
      ...productDraft(),
      name: "  Marca   Plus  ",
      barcode: "001234",
      dose: "0",
      unit: "mg",
    },
    null,
    null,
  );
  assert.equal(body.name, "Marca Plus");
  assert.equal(body.barcode, "001234");
  assert.equal(body.dose, 0);
  assert.equal(body.categoryId, null);
  assert.equal(body.description, null);
  assert.ok(!("price" in body));
  assert.ok(!("quantity" in body));
});
test("validates empty names, unsupported units, doses and barcodes", () => {
  const draft = { ...productDraft(), name: "Producto" };
  for (const dose of ["-1", "1.5", "1e3", "2147483648"])
    assert.throws(() => productBody({ ...draft, dose }, null, null));
  assert.throws(() => productBody({ ...draft, name: " " }, null, null));
  assert.throws(() => productBody({ ...draft, barcode: "123" }, null, null));
  assert.throws(() => productBody({ ...draft, unit: "unknown" }, null, null));
});
test("patch only includes changed fields and preserves explicit nulls", () => {
  const before = productBody(
    { ...productDraft(), name: "Producto", dose: "20", unit: "mg" },
    "category",
    "laboratory",
  );
  assert.deepEqual(changedProduct(before, before), {});
  assert.deepEqual(
    changedProduct(before, { ...before, dose: null, categoryId: null }),
    { dose: null, categoryId: null },
  );
});
test("explains catalog conflicts and does not expose unexpected server details", () => {
  assert.match(
    catalogError({ status: 409, data: { message: "Barcode already exists" } }),
    /código de barras/,
  );
  assert.match(catalogError({ status: 403 }), /permiso/);
  assert.doesNotMatch(
    catalogError({ status: 500, data: { message: "internal diagnostic" } }),
    /internal diagnostic/,
  );
});
