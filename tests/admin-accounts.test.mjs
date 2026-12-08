import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const ts = require("typescript");
async function load(path) {
  const result = ts.transpileModule(
    readFileSync(new URL(path, import.meta.url), "utf8"),
    {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ES2022,
      },
    },
  );
  return import(
    "data:text/javascript;base64," +
      Buffer.from(result.outputText).toString("base64")
  );
}
const { validPassword, roleLabel, adminError } = await load(
  "../src/features/admin/adminPresentation.ts",
);
const { returnPath } = await load("../src/features/auth/returnPath.ts");
test("validates the initial password length and bcrypt byte limit", () => {
  assert.equal(validPassword("short"), false);
  assert.equal(validPassword("123456789012"), true);
  assert.equal(validPassword("a".repeat(73)), false);
  assert.equal(validPassword("あ".repeat(24)), true);
  assert.equal(validPassword("あ".repeat(25)), false);
});
test("labels standard and legacy roles without assuming a privileged role", () => {
  assert.equal(roleLabel("ADMIN"), "Administrador");
  assert.equal(roleLabel("PHARMACIST"), "Farmacéutico");
  assert.equal(roleLabel("CUSTOMER"), "Cliente");
  assert.equal(roleLabel(null), "Sin rol");
  assert.equal(roleLabel("LEGACY"), "LEGACY");
});
test("explains duplicate identities and authorization errors without exposing unknown messages", () => {
  assert.match(
    adminError({
      status: 409,
      data: { message: "Email or username already registered" },
    }),
    /registrado/,
  );
  assert.match(adminError({ status: 403 }), /permiso/);
  assert.match(adminError({ status: 401 }), /sesión/);
  assert.doesNotMatch(
    adminError({ status: 500, data: { message: "private diagnostic" } }),
    /private diagnostic/,
  );
});
test("permits local admin routes after login and rejects external redirects", () => {
  for (const path of [
    "/admin",
    "/admin/users?pharmacyId=x",
    "/dashboard/checkout?x=1",
  ])
    assert.equal(returnPath({ from: path }), path);
  for (const path of [
    "//evil.example",
    "https://evil.example",
    "/login",
    "/admin/\\evil",
    "/administrator",
    "/admin\n",
  ])
    assert.equal(returnPath({ from: path }), "/dashboard");
});
