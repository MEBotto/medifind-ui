import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import {
  patchPage,
  patchDialog,
} from "../scripts/apply-admin-product-images.mjs";
const require = createRequire(import.meta.url);
const ts = require("typescript");
const orderSource = fs.readFileSync(
  new URL("../src/features/admin/catalog/galleryOrder.ts", import.meta.url),
  "utf8",
);
const { outputText } = ts.transpileModule(orderSource, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
});
const { moveGalleryImage, PRODUCT_IMAGE_LIMIT } = await import(
  "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
);

test("the first image is the principal and moving preserves every id", () => {
  const before = ["a", "b", "c"];
  assert.deepEqual(moveGalleryImage(before, 2, 0), ["c", "a", "b"]);
  assert.deepEqual(before, ["a", "b", "c"]);
  assert.deepEqual(moveGalleryImage(before, 0, 1), ["b", "a", "c"]);
});
test("invalid moves do not drop any image", () => {
  assert.deepEqual(moveGalleryImage(["a", "b"], -1, 0), ["a", "b"]);
  assert.deepEqual(moveGalleryImage(["a", "b"], 0, 2), ["a", "b"]);
  assert.deepEqual(moveGalleryImage(["a", "b"], 0.5, 1), ["a", "b"]);
  assert.equal(PRODUCT_IMAGE_LIMIT, 8);
});
const page = `import { ProductDialog } from "@/features/admin/catalog/CatalogDialogs";
function Example() {
  const [mode, setMode] = useState<{ product?: CatalogProduct } | null>(null);
  return <div>
    <FilterBar><FilterField>Existing filters</FilterField></FilterBar>
    <td className="p-3 text-right">
      <Button type="button" onClick={() => setMode({ product })}>Editar</Button>
    </td>
    {mode && (
        <ProductDialog
          key={mode.product?.id ?? "create"}
          owner={owner}
          product={mode.product}
          close={() => setMode(null)}
        />
    )}
  </div>;
}`;
const dialog = `export function ProductDialog({
  owner,
  product,
  close,
}: {
  owner: AdminOwner;
  product?: CatalogProduct;
  close: () => void;
}) {
  async function saveChanges() {
    await save({ owner, id: product?.id, body: payload }).unwrap();
    toast.success(product ? "Producto actualizado" : "Producto creado");
    close();
  }
  return <span>Imagen actual. La edición de galería se incorporará en la
                siguiente etapa.</span>;
}`;
function syntax(source, fileName) {
  const result = ts.transpileModule(source, {
    fileName,
    reportDiagnostics: true,
    compilerOptions: {
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
    },
  });
  assert.deepEqual(
    result.diagnostics?.filter(
      (d) => d.category === ts.DiagnosticCategory.Error,
    ) ?? [],
    [],
  );
}
test("formatted page integration preserves shared filters and is idempotent", () => {
  const result = patchPage(page);
  assert.match(result, /<FilterBar><FilterField>Existing filters/);
  assert.match(result, /onCreated=\{\(created\) =>/);
  assert.match(result, /<ProductGalleryDialog key=/);
  assert.equal(patchPage(result), result);
  syntax(result, "Page.tsx");
});
test("formatted dialog opens the gallery only on creation", () => {
  const result = patchDialog(dialog);
  assert.match(result, /if \(!product && onCreated\) onCreated\(saved\)/);
  assert.match(result, /else close\(\)/);
  assert.equal(patchDialog(result), result);
  syntax(result, "Dialog.tsx");
});
test("unrecognized source is rejected instead of silently replacing it", () => {
  assert.throws(() => patchPage("unrecognized page"));
  assert.throws(() => patchDialog("unrecognized dialog"));
});
