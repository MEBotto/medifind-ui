import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import {
  patchDialog,
  patchApi,
  patchEditor,
  patchEditorDialog,
  patchError,
} from "../scripts/apply-admin-review-images.mjs";
const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = readFileSync(
  new URL("../src/features/admin/catalog/reviewImageDraft.ts", import.meta.url),
  "utf8",
);
const code = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
}).outputText;
const { initialImageDraft, moveReviewImage, prepareReviewImages } =
  await import(
    "data:text/javascript;base64," + Buffer.from(code).toString("base64")
  );
const a = { id: "a", position: 1, imageUrl: "/a" },
  b = { id: "b", position: 0, imageUrl: "/b" };
test("orders original IDs and never mutates input", () => {
  const input = [a, b];
  const d = initialImageDraft(input);
  assert.deepEqual(d.originalIds, ["b", "a"]);
  assert.deepEqual(input, [a, b]);
  assert.deepEqual(
    moveReviewImage(d.entries, 1, 0).map((e) => e.key),
    ["a", "b"],
  );
  assert.deepEqual(
    d.entries.map((e) => e.key),
    ["b", "a"],
  );
});
test("unchanged files do not upload", async () => {
  const d = initialImageDraft([a, b]);
  assert.deepEqual(
    await prepareReviewImages(d, () => {
      throw Error("unexpected upload");
    }),
    { originalIds: ["b", "a"], imageIds: ["b", "a"] },
  );
});
test("stages only edited/new files and preserves selected order", async () => {
  const d = initialImageDraft([a, b]);
  const file = new Blob(["edit"]);
  d.entries = [{ key: "x", file }, d.entries[0]];
  const seen = [];
  assert.deepEqual(
    await prepareReviewImages(d, async (f) => {
      seen.push(f);
      return "new";
    }),
    { originalIds: ["b", "a"], imageIds: ["new", "b"] },
  );
  assert.deepEqual(seen, [file]);
});
test("empty draft explicitly removes originals", async () => {
  const d = initialImageDraft([a, b]);
  d.entries = [];
  assert.deepEqual(await prepareReviewImages(d, async () => ""), {
    originalIds: ["b", "a"],
    imageIds: [],
  });
});
test("rejects excess and invalid local entries", async () => {
  await assert.rejects(
    prepareReviewImages(
      {
        originalIds: [],
        entries: Array.from({ length: 6 }, () => ({ key: "x" })),
      },
      async () => "",
    ),
    /máximo/,
  );
  await assert.rejects(
    prepareReviewImages(
      { originalIds: [], entries: [{ key: "a", image: a }] },
      async () => "",
    ),
    /no válida/,
  );
});
test("failed staging does not produce approval selection", async () => {
  await assert.rejects(
    prepareReviewImages(
      { originalIds: [], entries: [{ key: "x", file: new Blob(["x"]) }] },
      async () => {
        throw Error("upload failed");
      },
    ),
    /upload failed/,
  );
});
test("patches editor props and current-image button idempotently", () => {
  const s =
    "interface ImageEditorProps { category: ImageCategory; }\nexport function ImageEditor({ category }: ImageEditorProps) { return <div>{!editor.image && (\n<ImageFileInput />)}</div>; }";
  const out = patchEditor(s);
  assert.match(out, /editor.choose\(sourceFile\)/);
  assert.equal(patchEditor(out), out);
  const d =
    "interface ImageEditorDialogProps { category: ImageCategory; }\nexport function ImageEditorDialog({ category }: ImageEditorDialogProps) { return <ImageEditor\n category={category} />; }";
  const n = patchEditorDialog(d);
  assert.match(n, /sourceFile=\{sourceFile\}/);
  assert.equal(patchEditorDialog(n), n);
});
test("installed files pass patch idempotence and TS syntax checks", () => {
  for (const [file, patch] of [
    ["src/features/admin/catalog/RequestReviewDialog.tsx", patchDialog],
    ["src/features/admin/catalog/adminRequestsApi.ts", patchApi],
    ["src/features/admin/catalog/requestReviewForm.ts", patchError],
    ["src/features/media/components/ImageEditor.tsx", patchEditor],
    ["src/features/media/components/ImageEditorDialog.tsx", patchEditorDialog],
  ]) {
    const s = readFileSync(file, "utf8");
    assert.equal(patch(s), s, `${file}: ejecutá el parche primero`);
    const result = ts.transpileModule(s, {
      fileName: file,
      reportDiagnostics: true,
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        target: ts.ScriptTarget.ES2022,
      },
    });
    assert.deepEqual(
      result.diagnostics?.filter(
        (d) => d.category === ts.DiagnosticCategory.Error,
      ),
      [],
    );
  }
});
