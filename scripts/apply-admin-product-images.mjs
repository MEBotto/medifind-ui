import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const pagePath = "src/pages/admin/AdminCatalogProductsPage.tsx";
const dialogPath = "src/features/admin/catalog/CatalogDialogs.tsx";
function replaceOnce(source, pattern, replacement, label) {
  const matches = [
    ...source.matchAll(
      new RegExp(
        pattern.source,
        pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g",
      ),
    ),
  ];
  if (matches.length !== 1)
    throw new Error(`${label}: expected one match, found ${matches.length}`);
  return source.replace(pattern, replacement);
}
export function patchPage(source) {
  if (source.includes("import { ProductGalleryDialog }")) return source;
  let s = replaceOnce(
    source,
    /import \{ ProductDialog \} from "@\/features\/admin\/catalog\/CatalogDialogs";/,
    '$&\nimport { ProductGalleryDialog } from "@/features/admin/catalog/ProductGalleryDialog";',
    "gallery import",
  );
  s = replaceOnce(
    s,
    /const \[mode, setMode\] = useState<\{ product\?: CatalogProduct \} \| null>\(null\);/,
    "$&\n  const [gallery, setGallery] = useState<CatalogProduct | null>(null);",
    "gallery state",
  );
  s = replaceOnce(
    s,
    /(<td className="p-3 text-right">)\s*(<Button\b[\s\S]*?onClick=\{\(\) => setMode\(\{ product \}\)\}[\s\S]*?<\/Button>)\s*<\/td>/,
    '$1\n                      <div className="flex flex-nowrap justify-end gap-2">\n                        <Button type="button" variant="outline" size="sm" className={outline} onClick={() => setGallery(product)}>\n                          <Image className="size-4" /> Imágenes\n                        </Button>\n                        $2\n                      </div>\n                    </td>',
    "row actions",
  );
  s = replaceOnce(
    s,
    /(<ProductDialog\b[\s\S]*?close=\{\(\) => setMode\(null\)\})\s*\/>/,
    "$1\n          onCreated={(created) => { setMode(null); setGallery(created); }}\n        />",
    "create callback",
  );
  s = replaceOnce(
    s,
    /(\{mode &&\s*\(?\s*<ProductDialog\b[\s\S]*?\/>\s*\)?\s*\})/,
    "$1\n      {gallery && <ProductGalleryDialog key={gallery.id} owner={owner} product={gallery} close={() => setGallery(null)} />}",
    "gallery render",
  );
  return s;
}
export function patchDialog(source) {
  if (source.includes("onCreated?:")) return source;
  let s = replaceOnce(
    source,
    /(export function ProductDialog\(\{\s*owner,\s*product,\s*close)(,?\s*\}:\s*\{)/,
    "$1, onCreated$2",
    "created callback destructuring",
  );
  s = replaceOnce(
    s,
    /(product\?: CatalogProduct;\s*close: \(\) => void)(;?)(\s*\}\))/,
    "$1; onCreated?: (product: CatalogProduct) => void;$3",
    "created callback type",
  );
  s = replaceOnce(
    s,
    /await save\(\{ owner, id: product\?\.id, body: payload \}\)\.unwrap\(\);/,
    "const saved = await save({ owner, id: product?.id, body: payload }).unwrap();",
    "saved entity",
  );
  s = replaceOnce(
    s,
    /(toast\.success\(product \? "Producto actualizado" : "Producto creado"\);)\s*close\(\);/,
    "$1\n      if (!product && onCreated) onCreated(saved);\n      else close();",
    "open after creation",
  );
  s = replaceOnce(
    s,
    /Imagen actual\. La edición de galería se incorporará en la\s+siguiente etapa\./,
    "Imagen actual. Para modificarla, utilizá la acción Imágenes del listado.",
    "old gallery notice",
  );
  return s;
}
export function apply(root, check = false) {
  const updates = [
    [pagePath, patchPage],
    [dialogPath, patchDialog],
  ].map(([relative, transform]) => {
    const file = path.join(root, relative);
    const original = fs.readFileSync(file, "utf8");
    return { file, relative, original, updated: transform(original) };
  });
  for (const { file, relative, original, updated } of updates) {
    if (original === updated) console.log(`SIN CAMBIOS ${relative}`);
    else {
      if (!check) fs.writeFileSync(file, updated);
      console.log(`${check ? "LISTO" : "ACTUALIZADO"} ${relative}`);
    }
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  try {
    apply(process.cwd(), process.argv.includes("--check"));
  } catch (error) {
    console.error("No se aplicó el parche:", error.message);
    process.exitCode = 1;
  }
}
