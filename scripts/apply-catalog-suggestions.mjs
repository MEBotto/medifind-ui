import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

// Every edit is checked before any file is written. Re-running is safe.
function replaceOnce(source, before, after, label) {
  const first = source.indexOf(before);
  if (first >= 0 && source.indexOf(before, first + before.length) < 0) {
    return source.slice(0, first) + after + source.slice(first + before.length);
  }
  // Prettier can change line breaks and indentation between tokens.
  const pattern = before
    .trim()
    .split(/\s+/)
    .map((part) => part.replace(/[.*+?^$\{\}()|[\]\\]/g, "\\$&"))
    .join("\\s+");
  const matches = [...source.matchAll(new RegExp(pattern, "g"))];
  if (matches.length !== 1)
    throw new Error(`No se encontró un anclaje único: ${label}`);
  const match = matches[0];
  return (
    source.slice(0, match.index) +
    after.trimStart() +
    source.slice(match.index + match[0].length)
  );
}
const addImport = (s, value) => value + "\n" + s;
function admin(s) {
  if (s.includes("function chooseSuggestedRecord(")) return s;
  s = addImport(
    s,
    'import { CatalogSuggestions } from "@/features/catalog/components/CatalogSuggestions";\nimport { suggestionInput } from "@/features/catalog/suggestionInput";\nimport type { CatalogSuggestion } from "@/features/catalog/catalogSuggestionsApi";\nimport { adminCatalogApi } from "./adminCatalogApi";',
  );
  s = replaceOnce(
    s,
    "const busy = state.isLoading;",
    "const [loadSuggestedProduct, loadingSuggestion] = adminCatalogApi.useLazyAdminCatalogProductQuery();\n  const busy = state.isLoading || loadingSuggestion.isFetching;",
    "admin busy",
  );
  s = replaceOnce(
    s,
    "  async function submit(",
    `  async function chooseSuggestedRecord(candidate: CatalogSuggestion) {
    if (busy || lock.current || candidate.conflicts.length || request.type === "PRODUCT_IMAGES") return;
    setError("");
    setConfirmed(false);
    lock.current = true;
    try {
      if (request.type === "PRODUCT") {
        const selected = await loadSuggestedProduct({ owner, id: candidate.id }, false).unwrap();
        setExistingProduct(selected);
      } else {
        setExistingReference({ id: candidate.id, name: candidate.name });
      }
      setDecision("LINK");
    } catch (e) { setError(reviewError(e)); }
    finally { lock.current = false; }
  }
  async function submit(`,
    "admin submit",
  );
  // Accept formatted or compact versions of the moderation ZIP.
  const anchor = /(\{\s*pending\s*&&\s*(?:\(\s*)?<>\s*)(<fieldset\b)/g;
  if ([...s.matchAll(anchor)].length !== 1)
    throw new Error(
      "No se encontró un bloque de decisión administrativo único en RequestReviewDialog.tsx",
    );
  s = s.replace(
    anchor,
    `$1
            {request.type !== "PRODUCT_IMAGES" && <CatalogSuggestions owner={owner} input={suggestionInput(request.type, { name: draft.name, barcode: draft.barcode, dose: draft.dose, unit: draft.unit, presentation: draft.presentation, laboratoryId: laboratory?.id })} disabled={busy} onSelect={candidate => void chooseSuggestedRecord(candidate)} actionLabel="Vincular existente" />}
            $2`,
  );
  return s;
}
function pharmacist(s) {
  if (s.includes("function chooseExistingProduct(")) return s;
  s = addImport(
    s,
    'import { CatalogSuggestions } from "./CatalogSuggestions";\nimport { suggestionInput } from "../suggestionInput";\nimport type { CatalogSuggestion } from "../catalogSuggestionsApi";\nimport { catalogApi } from "../catalogApi";\nimport type { InventoryProduct } from "@/features/inventory/inventoryApi";',
  );
  s = replaceOnce(
    s,
    "  onSaved,\n}: {",
    "  onSaved,\n  onUseExisting,\n}: {",
    "request props",
  );
  s = replaceOnce(
    s,
    "  onSaved: () => Promise<void>;\n})",
    "  onSaved: () => Promise<void>;\n  onUseExisting?: (product: InventoryProduct) => void;\n})",
    "request prop type",
  );
  s = replaceOnce(
    s,
    "  const disabled = busy || uncertain;",
    "  const [loadExisting, loadingExisting] = catalogApi.useLazyGetCatalogProductQuery();\n  const disabled = busy || uncertain || loadingExisting.isFetching;",
    "request disabled",
  );
  s = replaceOnce(
    s,
    "  async function submit(",
    `  async function chooseExistingProduct(candidate: CatalogSuggestion) {
    if (disabled || pending.current || !onUseExisting || !currentSession() || candidate.conflicts.length) return;
    if (!window.confirm("¿Usar este producto existente? Se descartarán los datos e imágenes de esta solicitud sin enviar.")) return;
    pending.current = true;
    setBusy(true);
    onBusyChange(true);
    setError("");
    try {
      const existing = await loadExisting(candidate.id, false).unwrap();
      if (currentSession()) onUseExisting(existing);
    } catch {
      if (currentSession()) setError("No se pudo abrir el producto existente. Buscalo desde Inventario o continuá revisando la solicitud.");
    } finally {
      pending.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  }
  async function submit(`,
    "request submit",
  );
  const anchor = /\{product\s*&&\s*\(\s*<ProductImageDraftGallery/;
  if (!anchor.test(s))
    throw new Error("No se encontró la galería de solicitud");
  s = s.replace(
    anchor,
    `<CatalogSuggestions
            owner={{ userId: owner.userId, generation: owner.generation, role: "PHARMACIST" }}
            input={suggestionInput(type, { name, barcode, dose, unit, presentation, laboratoryId: laboratory?.id })}
            disabled={disabled}
            onSelect={product && onUseExisting ? candidate => void chooseExistingProduct(candidate) : undefined}
            actionLabel="Usar producto existente"
            hint={product ? "Si es el mismo producto, agregalo a tu inventario sin solicitar otro registro. Compará dosis, unidad y presentación." : "Si el registro ya existe, no hace falta solicitar su alta: podés seleccionarlo al cargar un producto."}
          />
          {product && (
            <ProductImageDraftGallery`,
  );
  return s;
}
function requests(s) {
  if (s.includes("onUseExisting?:")) return s;
  s = addImport(
    s,
    'import type { InventoryProduct } from "@/features/inventory/inventoryApi";',
  );
  s = replaceOnce(
    s,
    "  requestType,\n  onRequest,\n  onClose,",
    "  requestType,\n  onRequest,\n  onClose,\n  onUseExisting,",
    "request content props",
  );
  s = replaceOnce(
    s,
    "  onRequest: (type: CatalogRequestType) => void;\n  onClose: () => void;",
    "  onRequest: (type: CatalogRequestType) => void;\n  onClose: () => void;\n  onUseExisting?: (product: InventoryProduct) => void;",
    "request content type",
  );
  return replaceOnce(
    s,
    "            initialType={requestType}",
    "            initialType={requestType}\n            onUseExisting={onUseExisting}",
    "request dialog callback",
  );
}
function workspace(s) {
  if (s.includes("setInitialProduct")) return s;
  s = addImport(
    s,
    'import type { InventoryProduct } from "@/features/inventory/inventoryApi";',
  );
  s = replaceOnce(
    s,
    "  function openRequest(type: CatalogRequestType) {",
    "  const [initialProduct, setInitialProduct] = useState<InventoryProduct | null>(null);\n  function openRequest(type: CatalogRequestType) {\n    setInitialProduct(null);",
    "workspace state",
  );
  s = replaceOnce(
    s,
    "onClick={() => setTab(item.value)}",
    "onClick={() => { if (item.value !== tab) setInitialProduct(null); setTab(item.value); }}",
    "workspace tabs",
  );
  s = replaceOnce(
    s,
    '          onRequestProduct={() => openRequest("PRODUCT")}',
    '          onRequestProduct={() => openRequest("PRODUCT")}\n          initialProduct={initialProduct}\n          onInitialProductConsumed={() => setInitialProduct(null)}',
    "workspace inventory",
  );
  return replaceOnce(
    s,
    "          onClose={() => setRequestType(null)}",
    '          onClose={() => setRequestType(null)}\n          onUseExisting={product => { setInitialProduct(product); setRequestType(null); setTab("inventory"); }}',
    "workspace request callback",
  );
}
function inventory(s) {
  if (s.includes("onInitialProductConsumed?:")) return s;
  s = addImport(
    s,
    'import type { InventoryProduct } from "@/features/inventory/inventoryApi";',
  );
  s = replaceOnce(
    s,
    '  | { kind: "add" }',
    '  | { kind: "add"; initialProduct?: InventoryProduct }',
    "inventory editor",
  );
  s = replaceOnce(
    s,
    "  onRequestProduct,\n}: {",
    "  onRequestProduct,\n  initialProduct,\n  onInitialProductConsumed,\n}: {",
    "inventory props",
  );
  s = replaceOnce(
    s,
    "  onRequestProduct?: () => void;\n})",
    "  onRequestProduct?: () => void;\n  initialProduct?: InventoryProduct | null;\n  onInitialProductConsumed?: () => void;\n})",
    "inventory prop type",
  );
  s = replaceOnce(
    s,
    "useState<Editor | null>(null)",
    'useState<Editor | null>(() => initialProduct ? { kind: "add", initialProduct } : null)',
    "inventory state",
  );
  s = replaceOnce(
    s,
    "    if (!busy.current) setEditor(null);",
    "    if (!busy.current) { setEditor(null); onInitialProductConsumed?.(); }",
    "inventory close",
  );
  return replaceOnce(
    s,
    '              listing={editor.kind === "edit" ? editor.listing : undefined}',
    '              listing={editor.kind === "edit" ? editor.listing : undefined}\n              initialProduct={editor.kind === "add" ? editor.initialProduct : undefined}',
    "inventory dialog prefill",
  );
}
function inventoryDialog(s) {
  if (s.includes("initialProduct?: InventoryProduct")) return s;
  s = replaceOnce(
    s,
    "  listing?: InventoryListing;",
    "  listing?: InventoryListing;\n  initialProduct?: InventoryProduct;",
    "inventory editor props",
  );
  s = replaceOnce(
    s,
    "  listing,\n  onClose,",
    "  listing,\n  initialProduct,\n  onClose,",
    "inventory editor destructuring",
  );
  return replaceOnce(
    s,
    "listing?.product ?? null,",
    "listing?.product ?? initialProduct ?? null,",
    "inventory editor selection",
  );
}
export const patches = [
  ["src/features/admin/catalog/RequestReviewDialog.tsx", admin],
  ["src/features/catalog/components/CatalogRequestDialog.tsx", pharmacist],
  ["src/features/catalog/components/CatalogRequestsContent.tsx", requests],
  ["src/pages/dashboard/MyProductsPage.tsx", workspace],
  ["src/features/inventory/components/InventoryContent.tsx", inventory],
  [
    "src/features/inventory/components/InventoryEditDialog.tsx",
    inventoryDialog,
  ],
];
export function apply(root, check = false) {
  const files = patches.map(([path, transform]) => {
    const full = resolve(root, path);
    if (!existsSync(full))
      throw new Error(`Falta ${path}. Aplicá primero la etapa de moderación.`);
    const before = readFileSync(full, "utf8");
    const normalized = before.replace(/\r\n/g, "\n");
    const result = transform(normalized);
    const after = before.includes("\r\n")
      ? result.replace(/\n/g, "\r\n")
      : result;
    return { path, full, before, after };
  });
  for (const f of files) {
    console.log(
      `${f.before === f.after ? "SIN CAMBIOS" : check ? "LISTO" : "ACTUALIZADO"} ${f.path}`,
    );
    if (!check && f.before !== f.after) writeFileSync(f.full, f.after);
  }
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  try {
    apply(process.cwd(), process.argv.includes("--check"));
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
