import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  LoaderCircle,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageEditorDialog } from "@/features/media/components/ImageEditorDialog";
import { outline, primary } from "@/features/admin/AdminShared";
import type { AdminOwner } from "@/features/admin/adminApi";
import { CatalogThumbnail } from "./CatalogThumbnail";
import {
  useAdminChangeProductImagesMutation,
  useAdminProductImagesQuery,
} from "./adminProductImagesApi";
import { moveGalleryImage, PRODUCT_IMAGE_LIMIT } from "./galleryOrder";
import type { CatalogProduct } from "./adminCatalogApi";
import { catalogError } from "./catalogForm";

export function ProductGalleryDialog({
  owner,
  product,
  close,
}: {
  owner: AdminOwner;
  product: Pick<CatalogProduct, "id" | "name">;
  close: () => void;
}) {
  const args = { owner, productId: product.id };
  const query = useAdminProductImagesQuery(args, {
    refetchOnMountOrArgChange: true,
  });
  const [change] = useAdminChangeProductImagesMutation();
  const [editing, setEditing] = useState<
    { action: "add" } | { action: "replace"; assetId: string } | null
  >(null);
  const [removeId, setRemoveId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const images = [...(query.currentData ?? [])].sort(
    (a, b) => a.position - b.position,
  );
  const blocked =
    busy || query.isFetching || query.isError || !query.currentData;

  async function perform(input: Parameters<typeof change>[0], message: string) {
    if (lock.current || blocked) throw new Error("Gallery unavailable");
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await change(input).unwrap();
      toast.success(message);
      // Invalidation refreshes the list and product thumbnails. Explicitly wait for
      // the authoritative gallery before allowing another write.
      const refreshed = await query.refetch();
      if (refreshed.isError)
        setError(
          "El cambio se guardó, pero no pudimos actualizar la galería. Reintentá la consulta.",
        );
    } catch (e) {
      setError(catalogError(e));
      toast.error(catalogError(e));
      throw e;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  function move(from: number, to: number) {
    if (blocked || from === to || removeId || editing) return;
    void perform(
      {
        ...args,
        action: "reorder",
        imageIds: moveGalleryImage(
          images.map((image) => image.id),
          from,
          to,
        ),
      },
      "Orden actualizado",
    ).catch(() => {});
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !lock.current && !editing) close();
      }}
    >
      <DialogContent
        showCloseButton={!busy && !editing}
        className="flex max-h-[90dvh] min-h-0 flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-3xl"
        onEscapeKeyDown={(event) => {
          if (lock.current || editing) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (lock.current || editing) event.preventDefault();
        }}
      >
        <DialogHeader className="shrink-0 border-b border-border px-5 py-4 pr-12 text-left">
          <DialogTitle>Imágenes del producto</DialogTitle>
          <DialogDescription>
            {product.name} · La primera imagen se muestra como principal en el
            catálogo.
          </DialogDescription>
        </DialogHeader>
        <div
          className="catalog-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-5"
          aria-busy={busy || query.isFetching}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Galería oficial</p>
              <p className="text-xs text-muted-foreground">
                {query.currentData
                  ? `${images.length} de ${PRODUCT_IMAGE_LIMIT} imágenes`
                  : "Consultando imágenes…"}
              </p>
            </div>
            <Button
              type="button"
              className={primary}
              disabled={
                blocked ||
                images.length >= PRODUCT_IMAGE_LIMIT ||
                Boolean(removeId) ||
                Boolean(editing)
              }
              onClick={() => setEditing({ action: "add" })}
            >
              <ImagePlus className="size-4" /> Agregar imagen
            </Button>
          </div>
          {query.isError ? (
            <div
              role="alert"
              className="space-y-3 rounded-xl border border-border p-5 text-center"
            >
              <p className="text-sm">No pudimos cargar la galería.</p>
              <Button
                type="button"
                variant="outline"
                className={outline}
                disabled={busy || query.isFetching}
                onClick={() => void query.refetch()}
              >
                Reintentar
              </Button>
            </div>
          ) : !query.currentData ? (
            <div
              role="status"
              className="flex min-h-40 items-center justify-center gap-2 text-sm text-muted-foreground"
            >
              <LoaderCircle className="size-5 animate-spin" /> Cargando
              imágenes…
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {images.map((image, index) => (
                <article
                  key={image.id}
                  className="min-w-0 space-y-2 rounded-xl border border-border bg-card p-2"
                >
                  <CatalogThumbnail
                    path={image.imageUrl}
                    className="h-auto w-full aspect-square rounded-lg bg-white"
                  />
                  <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                    {index === 0 ? (
                      <>
                        <Star className="size-3.5 fill-brand text-brand-text" />{" "}
                        <span className="text-brand-text">
                          Imagen principal
                        </span>
                      </>
                    ) : (
                      `Imagen ${index + 1}`
                    )}
                  </p>
                  <div className="flex flex-wrap gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer text-brand-text hover:bg-brand-soft"
                      aria-label={`Elegir imagen ${index + 1} como principal`}
                      title="Elegir como principal"
                      disabled={
                        blocked ||
                        index === 0 ||
                        Boolean(removeId) ||
                        Boolean(editing)
                      }
                      onClick={() => move(index, 0)}
                    >
                      <Star className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer"
                      aria-label={`Mover imagen ${index + 1} a la izquierda`}
                      title="Mover antes"
                      disabled={
                        blocked ||
                        index === 0 ||
                        Boolean(removeId) ||
                        Boolean(editing)
                      }
                      onClick={() => move(index, index - 1)}
                    >
                      <ArrowLeft className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer"
                      aria-label={`Mover imagen ${index + 1} a la derecha`}
                      title="Mover después"
                      disabled={
                        blocked ||
                        index === images.length - 1 ||
                        Boolean(removeId) ||
                        Boolean(editing)
                      }
                      onClick={() => move(index, index + 1)}
                    >
                      <ArrowRight className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer"
                      aria-label={`Reemplazar imagen ${index + 1}`}
                      title="Reemplazar imagen"
                      disabled={
                        blocked || Boolean(removeId) || Boolean(editing)
                      }
                      onClick={() =>
                        setEditing({ action: "replace", assetId: image.id })
                      }
                    >
                      <Pencil className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="size-8 cursor-pointer text-destructive hover:bg-destructive/10! hover:text-destructive!"
                      aria-label={`Eliminar imagen ${index + 1}`}
                      title="Eliminar imagen"
                      disabled={
                        blocked || Boolean(removeId) || Boolean(editing)
                      }
                      onClick={() => setRemoveId(image.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                </article>
              ))}
              {images.length < PRODUCT_IMAGE_LIMIT && (
                <button
                  type="button"
                  disabled={blocked || Boolean(removeId) || Boolean(editing)}
                  onClick={() => setEditing({ action: "add" })}
                  className="flex aspect-square min-w-0 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 p-3 text-center text-brand-text hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ImagePlus className="size-7" />
                  <span className="text-sm font-medium">Agregar imagen</span>
                  <span className="text-xs text-muted-foreground">
                    Seleccionar o arrastrar en el editor
                  </span>
                </button>
              )}
            </div>
          )}
          {removeId && (
            <div
              role="alert"
              className="space-y-3 rounded-xl border border-destructive/40 bg-destructive/5 p-3"
            >
              <p className="text-sm font-medium">
                ¿Eliminar esta imagen de la galería pública?
              </p>
              <p className="text-xs text-muted-foreground">
                El cambio se guarda inmediatamente. No se puede deshacer desde
                esta pantalla.
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className={outline}
                  disabled={busy}
                  onClick={() => setRemoveId(null)}
                >
                  Cancelar
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={blocked}
                  onClick={() => {
                    const id = removeId;
                    void perform(
                      { ...args, action: "remove", assetId: id },
                      "Imagen eliminada",
                    )
                      .then(() => setRemoveId(null))
                      .catch(() => {});
                  }}
                >
                  Eliminar imagen
                </Button>
              </div>
            </div>
          )}
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <p className="text-xs leading-relaxed text-muted-foreground">
            JPEG, PNG o WebP · originales de hasta 10 MB · salida 800 × 800 px.
            Los cambios de galería se publican al guardar cada operación.
          </p>
        </div>
        <footer className="flex shrink-0 items-center justify-between gap-3 border-t border-border p-4">
          <span role="status" className="text-xs text-muted-foreground">
            {busy
              ? "Guardando cambios…"
              : query.isFetching
                ? "Actualizando…"
                : ""}
          </span>
          <Button
            type="button"
            variant="outline"
            className={outline}
            disabled={busy || Boolean(editing)}
            onClick={close}
          >
            Cerrar
          </Button>
        </footer>
        <ImageEditorDialog
          open={editing !== null}
          onOpenChange={(open) => {
            if (!open && !lock.current) setEditing(null);
          }}
          category="product"
          title={
            editing?.action === "replace"
              ? "Reemplazar imagen del producto"
              : "Agregar imagen del producto"
          }
          disabled={busy}
          onSave={async (file) => {
            if (!editing) throw new Error("No image selected");
            await perform(
              { ...args, ...editing, file },
              editing.action === "replace"
                ? "Imagen reemplazada"
                : "Imagen agregada",
            );
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
