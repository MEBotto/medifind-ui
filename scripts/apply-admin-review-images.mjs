import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

function replace(source, pattern, value, label) {
  const matches = source.match(
    new RegExp(
      pattern.source,
      pattern.flags.includes("g") ? pattern.flags : pattern.flags + "g",
    ),
  );
  if (matches?.length !== 1)
    throw new Error(
      `${label}: se esperaba una coincidencia, encontradas ${matches?.length ?? 0}`,
    );
  return source.replace(pattern, value);
}
export function patchDialog(source) {
  if (source.includes("const imageDraftReady =")) return source;
  let s = replace(
    source,
    /import \{ usePrivateImage \} from "@\/features\/media\/usePrivateImage";/,
    `import { ReviewImageGallery } from "./ReviewImageGallery";
import { initialImageDraft, prepareReviewImages, type ReviewImageDraft } from "./reviewImageDraft";
import { useStageReviewImageMutation } from "./reviewImageApi";`,
    "import galería",
  );
  s = replace(
    s,
    /function ProposedImage\([\s\S]*?(?=export function RequestReviewDialog\()/,
    "",
    "galería anterior",
  );
  s = replace(
    s,
    /const pending = request.status === "PENDING";/,
    `$&
  const imageRequest = request.type === "PRODUCT" || request.type === "PRODUCT_IMAGES";
  const imageQuery = useAdminRequestImagesQuery(pending && imageRequest ? { owner, id: request.id } : skipToken, { refetchOnMountOrArgChange: true });
  const [imageDraft, setImageDraft] = useState<ReviewImageDraft | null>(null);
  const [savingImages, setSavingImages] = useState(false);
  const [stageReviewImage] = useStageReviewImageMutation();
  const originalImages = imageQuery.currentData ? initialImageDraft(imageQuery.currentData) : null;
  const currentImages = imageDraft ?? originalImages;
  const imageDraftReady = Boolean(currentImages && !imageQuery.isError && !imageQuery.isFetching);`,
    "estado de imágenes",
  );
  s = replace(
    s,
    /const busy = state.isLoading(?: \|\| loadingSuggestion.isFetching)?;/,
    (m) => m.slice(0, -1) + " || savingImages;",
    "estado ocupado",
  );
  s = replace(
    s,
    /: null;\s*const target = useAdminCatalogProductQuery\(/,
    `: pending && decision === "LINK" && request.type === "PRODUCT" ? existingProduct?.id : null;
  const target = useAdminCatalogProductQuery(`,
    "comparación oficial",
  );
  s = replace(
    s,
    /await review\(\{ owner, id: request.id, body \}\).unwrap\(\);/,
    `let reviewBody: typeof body | (Extract<typeof body, { decision: "APPROVE" }> & { imageSelection: import("./reviewImageDraft").ReviewImageSelection }) = body;
      if (body.decision === "APPROVE" && imageRequest) {
        if (!imageDraftReady || !currentImages) throw new Error("Esperá a que se carguen las imágenes originales o reintentá la consulta.");
        if (request.type === "PRODUCT_IMAGES") {
          if (!currentImages.entries.length) throw new Error("Seleccioná al menos una imagen para aprobar.");
          if (!target.currentData || target.isError || target.isFetching) throw new Error("Esperá a que se cargue la galería oficial.");
          if (target.currentData.images.length + currentImages.entries.length > 8) throw new Error("La galería oficial no tiene espacio. Quitá imágenes del borrador.");
        }
        setSavingImages(true);
        const imageSelection = await prepareReviewImages(currentImages, async file => (await stageReviewImage({ owner, id: request.id, file }).unwrap()).id);
        reviewBody = { ...body, imageSelection };
      }
      await review({ owner, id: request.id, body: reviewBody }).unwrap();`,
    "aprobación",
  );
  // Only the submit finally block, not the suggestion picker.
  s = replace(
    s,
    /(catch\s*\(e\)\s*\{\s*setError\(e instanceof Error \? e.message : reviewError\(e\)\);\s*\}\s*finally\s*\{\s*lock.current = false;)/,
    "$1\n      setSavingImages(false);",
    "finalizar aprobación",
  );
  s = replace(
    s,
    /<ProposedGallery\s+owner=\{owner\}\s+request=\{request\}\s*\/>/,
    `<div className="space-y-2">
                  {imageQuery.isError ? <p role="alert" className="text-sm text-destructive">No se pudieron consultar las imágenes. <button type="button" className="underline" disabled={busy} onClick={() => void imageQuery.refetch()}>Reintentar</button></p> : !currentImages || !originalImages ? <p className="text-sm text-muted-foreground">Consultando imágenes…</p> : <ReviewImageGallery
                    entries={decision === "APPROVE" ? currentImages.entries : originalImages.entries}
                    onChange={entries => setImageDraft({ originalIds: currentImages.originalIds, entries })}
                    onReset={() => setImageDraft(null)}
                    changed={decision === "APPROVE" && imageDraft !== null}
                    disabled={busy || decision !== "APPROVE" || imageQuery.isFetching}
                    append={request.type === "PRODUCT_IMAGES"}
                    limit={request.type === "PRODUCT_IMAGES" && target.currentData ? Math.max(0, Math.min(5, 8 - target.currentData.images.length)) : 5}
                  />}
                </div>`,
    "render galería",
  );
  return s;
}
export function patchApi(s) {
  if (s.includes("type AdminReview =")) return s;
  s = replace(
    s,
    /export type ProposalImage = \{[^\n]*\};/,
    '$&\nimport type { ReviewImageSelection } from "./reviewImageDraft";\ntype AdminReview = (Extract<Review, { decision: "APPROVE" }> & { imageSelection?: ReviewImageSelection }) | Exclude<Review, { decision: "APPROVE" }>;',
    "tipo de revisión",
  );
  return replace(s, /body: Review\b/, "body: AdminReview", "body revisión");
}
export function patchEditor(s) {
  if (s.includes("sourceFile?: File;")) return s;
  s = replace(
    s,
    /interface ImageEditorProps\s*\{/,
    "$&\n  sourceFile?: File;",
    "props editor",
  );
  s = replace(
    s,
    /export function ImageEditor\(\{/,
    "$&\n  sourceFile,",
    "argumento editor",
  );
  return replace(
    s,
    /\{!editor.image && \(\s*<ImageFileInput/,
    `{!editor.image && sourceFile && <Button type="button" variant="outline" disabled={blocked} onClick={() => void editor.choose(sourceFile)} className="w-full rounded-xl">Usar imagen actual</Button>}
        {!editor.image && (
          <ImageFileInput`,
    "precargar imagen",
  );
}
export function patchEditorDialog(s) {
  if (s.includes("sourceFile?: File;")) return s;
  s = replace(
    s,
    /interface ImageEditorDialogProps\s*\{/,
    "$&\n  sourceFile?: File;",
    "props diálogo editor",
  );
  s = replace(
    s,
    /export function ImageEditorDialog\(\{/,
    "$&\n  sourceFile,",
    "argumento diálogo editor",
  );
  return replace(
    s,
    /<ImageEditor\s+category=\{category\}/,
    "<ImageEditor sourceFile={sourceFile} category={category}",
    "prop editor",
  );
}
export function patchError(s) {
  if (s.includes("CATALOG_IMAGES_CHANGED")) return s;
  return replace(
    s,
    /const m = e\?\.data\?\.message;/,
    `$&
  if (m === "Proposal images changed" || e?.data?.code === "CATALOG_IMAGES_CHANGED") return "Las imágenes originales cambiaron. Cerrá la revisión y volvé a abrirla.";
  if (e?.data?.code === "CATALOG_IMAGE_UNAVAILABLE") return "Una carga temporal ya no está disponible. Volvé a aprobar para subir las imágenes de nuevo.";`,
    "errores",
  );
}
const files = [
  ["src/features/admin/catalog/RequestReviewDialog.tsx", patchDialog],
  ["src/features/admin/catalog/adminRequestsApi.ts", patchApi],
  ["src/features/admin/catalog/requestReviewForm.ts", patchError],
  ["src/features/media/components/ImageEditor.tsx", patchEditor],
  ["src/features/media/components/ImageEditorDialog.tsx", patchEditorDialog],
];
if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    const changes = files.map(([p, transform]) => {
      const before = fs.readFileSync(p, "utf8");
      const after = transform(before.replace(/\r\n/g, "\n"));
      return {
        p,
        before,
        after: before.includes("\r\n") ? after.replace(/\n/g, "\r\n") : after,
      };
    });
    const check = process.argv.includes("--check");
    for (const { p, before, after } of changes) {
      if (!check && before !== after) fs.writeFileSync(p, after);
      console.log(
        `${before === after ? "SIN CAMBIOS" : check ? "LISTO" : "APLICADO"} ${p}`,
      );
    }
  } catch (e) {
    console.error(e.message);
    process.exitCode = 1;
  }
}
