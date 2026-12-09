import { test } from "node:test";
import assert from "node:assert/strict";
import {
  patchApp,
  patchLayout,
} from "../scripts/apply-admin-catalog-requests.mjs";
import { readFileSync } from "node:fs";
import ts from "typescript";
import vm from "node:vm";
function load(path, dependencies = {}) {
  const content = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(content, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
    },
  });
  const exports = {};
  vm.runInNewContext(outputText, {
    exports,
    require: (key) => {
      if (!(key in dependencies)) throw new Error(key);
      return dependencies[key];
    },
  });
  return exports;
}
const form = load("../src/features/admin/catalog/catalogForm.ts");
const { makeReview, initialReviewDraft } = load(
  "../src/features/admin/catalog/requestReviewForm.ts",
  { "./catalogForm": form },
);
const request = {
  id: "id",
  type: "PRODUCT",
  status: "PENDING",
  payload: { name: "Prueba", dose: 0, unit: "mg" },
};
const base = {
  request,
  decision: "APPROVE",
  draft: initialReviewDraft(request),
  categoryId: null,
  laboratoryId: null,
  useParent: false,
  reason: "",
  notes: "",
};
const plain = (v) => JSON.parse(JSON.stringify(v));
test("product approval omits optional nulls and preserves zero dose", () =>
  assert.deepEqual(plain(makeReview(base)), {
    decision: "APPROVE",
    payload: { name: "Prueba", dose: 0, unit: "mg" },
  }));
test("image approval does not send product payload; link forbidden", () => {
  const req = { ...request, type: "PRODUCT_IMAGES" };
  assert.deepEqual(plain(makeReview({ ...base, request: req })), {
    decision: "APPROVE",
  });
  assert.throws(() =>
    makeReview({ ...base, request: req, decision: "LINK", entityId: "id" }),
  );
});
test("reject validates reason; link needs a target", () => {
  assert.throws(() => makeReview({ ...base, decision: "REJECT", reason: " " }));
  assert.throws(() => makeReview({ ...base, decision: "LINK" }));
  assert.deepEqual(
    plain(makeReview({ ...base, decision: "REJECT", reason: " Duplicado " })),
    { decision: "REJECT", reason: "Duplicado" },
  );
});
test("parent laboratory requires approval or a replacement", () => {
  const req = {
    ...request,
    payload: { ...request.payload, parentRequestId: "parent" },
    parentRequest: { id: "parent", status: "PENDING" },
  };
  assert.throws(() => makeReview({ ...base, request: req, useParent: true }));
  assert.equal(
    makeReview({ ...base, request: req, useParent: true, laboratoryId: "lab" })
      .payload.laboratoryId,
    "lab",
  );
});
test("reviewed requests cannot be changed", () =>
  assert.throws(() =>
    makeReview({ ...base, request: { ...request, status: "APPROVED" } }),
  ));
test("route and navigation integration is idempotent", () => {
  const a =
    'const AdminCatalogProducts = lazy(\n<Route path="*" element={<Navigate to="/admin" replace />} />';
  const l =
    '  Building2,\n  { to: "/admin/account", title: "Mi cuenta", icon: UserRound },';
  assert.equal(patchApp(patchApp(a)), patchApp(a));
  assert.equal(patchLayout(patchLayout(l)), patchLayout(l));
  assert.match(patchApp(a), /catalog\/requests/);
  assert.match(patchLayout(l), /ClipboardList/);
});
