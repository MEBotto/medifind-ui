import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { store } from "@/app/store";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ProductImageDraftGallery } from "@/features/media/components/ProductImageDraftGallery";
import type {
  InventoryOwner,
  InventoryListing,
} from "@/features/inventory/inventoryApi";
import {
  useStageCatalogImageMutation,
  useSubmitMyCatalogRequestMutation,
} from "../catalogRequestsApi";

export function ProductImageProposalDialog({
  owner,
  listing,
  onClose,
  onBusyChange,
}: {
  owner: InventoryOwner;
  listing: InventoryListing;
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const [files, setFiles] = useState<Blob[]>([]);
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState("");
  const pending = useRef(false);
  const [stage] = useStageCatalogImageMutation();
  const [submitRequest] = useSubmitMyCatalogRequestMutation();
  function currentSession() {
    const auth = store.getState().auth;
    return (
      auth.generation === owner.generation &&
      auth.session?.user.id === owner.userId &&
      auth.session?.user.role === "PHARMACIST"
    );
  }
  async function submit() {
    if (pending.current || uncertain || !currentSession()) return;
    setAttempted(true);
    setError("");
    if (!files.length) return;
    pending.current = true;
    setBusy(true);
    onBusyChange(true);
    let submitting = false;
    let close = false;
    try {
      const imageIds: string[] = [];
      for (const [index, file] of files.entries()) {
        if (!currentSession()) return;
        setProgress(`Subiendo imagen ${index + 1} de ${files.length}...`);
        imageIds.push((await stage({ owner, file }).unwrap()).id);
      }
      if (!currentSession()) return;
      submitting = true;
      setProgress("Enviando solicitud...");
      await submitRequest({
        owner,
        body: {
          type: "PRODUCT_IMAGES",
          payload: {
            productId: listing.product.id,
            name: listing.product.name,
          },
          imageIds,
        },
      }).unwrap();
      if (!currentSession()) return;
      toast.success(
        "Propuesta enviada. Consultá el estado en Mis solicitudes.",
      );
      close = true;
    } catch (err) {
      if (!currentSession()) return;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? err.status
          : undefined;
      const unknown =
        submitting &&
        (status === "FETCH_ERROR" ||
          status === "TIMEOUT_ERROR" ||
          status === "PARSING_ERROR" ||
          (typeof status === "number" && status >= 500));
      setUncertain(unknown);
      setError(
        unknown
          ? "No pudimos confirmar el envío. Revisá Mis solicitudes antes de volver a enviar."
          : submitting && status === 409
            ? "Ya hay una propuesta pendiente o una imagen temporal dejó de estar disponible. Revisá el historial."
            : "No pudimos enviar las imágenes. Revisá los permisos y la conexión e intentá nuevamente.",
      );
    } finally {
      pending.current = false;
      setBusy(false);
      setProgress("");
      onBusyChange(false);
      if (close && currentSession()) onClose();
    }
  }
  return (
    <DialogContent
      showCloseButton={!busy}
      onEscapeKeyDown={(event) => {
        if (pending.current) event.preventDefault();
      }}
      onInteractOutside={(event) => {
        if (pending.current) event.preventDefault();
      }}
      style={{
        maxWidth: "40rem",
        width: "calc(100% - 2rem)",
        maxHeight: "calc(100dvh - 2rem)",
      }}
      className="flex min-h-0 flex-col gap-0 overflow-hidden rounded-2xl p-0"
    >
      <DialogHeader className="shrink-0 border-b border-border p-5 pr-12 text-left">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
            <ImagePlus className="size-6" />
          </div>
          <div>
            <DialogTitle>Proponer imágenes</DialogTitle>
            <DialogDescription>{listing.product.name}</DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <div className="catalog-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-5">
        {Boolean(listing.product.images?.length) && (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">
              Imágenes oficiales actuales
            </h3>
            <div className="flex flex-wrap gap-2">
              {listing.product.images?.map((image) => (
                <img
                  key={image.id}
                  src={image.imageUrl}
                  alt="Imagen oficial"
                  loading="lazy"
                  className="size-16 rounded-lg border border-border bg-white object-contain"
                />
              ))}
            </div>
          </section>
        )}
        <ProductImageDraftGallery
          files={files}
          onChange={setFiles}
          invalid={attempted && !files.length}
          disabled={busy || uncertain}
        />
        <p className="rounded-xl bg-brand-soft p-3 text-xs text-brand-text">
          Las imágenes se publicarán únicamente tras la aprobación
          administrativa. No reemplazarán las imágenes oficiales existentes.
        </p>
      </div>
      <footer className="shrink-0 space-y-3 border-t border-border p-4">
        {error && (
          <p
            role="alert"
            className="rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/40 dark:text-red-300"
          >
            {error}
          </p>
        )}
        {progress && (
          <p role="status" className="text-sm text-muted-foreground">
            {progress}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onClose}
            className="cursor-pointer rounded-xl"
          >
            {uncertain ? "Cerrar" : "Cancelar"}
          </Button>
          <Button
            type="button"
            disabled={busy || uncertain}
            onClick={() => void submit()}
            className="cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Send className="size-4" />
            )}{" "}
            Enviar solicitud
          </Button>
        </div>
      </footer>
    </DialogContent>
  );
}
