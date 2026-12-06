import { useRef, useState } from "react";
import { ImagePlus, Trash2, Info, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ImageEditorDialog } from "@/features/media/components/ImageEditorDialog";
import {
  useSetMyPharmacyImageMutation,
  type PharmacyCommercial,
  type PharmacyOwner,
  type PharmacyImageSlot,
} from "../myPharmacyApi";
import { PharmacyBrandImage } from "./PharmacyBrandImage";
export function PharmacyBrandingForm({
  owner,
  pharmacy,
}: {
  owner: PharmacyOwner;
  pharmacy: PharmacyCommercial;
}) {
  const [slot, setSlot] = useState<PharmacyImageSlot | null>(null);
  const [removeSlot, setRemoveSlot] = useState<PharmacyImageSlot | null>(null);
  const [mutate, { isLoading }] = useSetMyPharmacyImageMutation();
  const lock = useRef(false);
  async function save(target: PharmacyImageSlot, file?: Blob) {
    if (lock.current) throw Error("Operación en curso");
    lock.current = true;
    try {
      await mutate({ owner, slot: target, file }).unwrap();
      toast.success(file ? "Imagen actualizada." : "Imagen eliminada.");
    } finally {
      lock.current = false;
    }
  }
  async function remove() {
    if (!removeSlot || lock.current) return;
    try {
      await save(removeSlot);
      setRemoveSlot(null);
    } catch {
      toast.error(
        "No pudimos confirmar la eliminación. Actualizá antes de reintentar.",
      );
    }
  }
  const options = [
    { key: "logo", label: "Logo", size: "512 × 512 px", url: pharmacy.logoUrl },
    {
      key: "cover",
      label: "Portada",
      size: "1280 × 720 px",
      url: pharmacy.coverUrl,
    },
  ] as const;
  return (
    <section className="space-y-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-semibold">Imagen comercial</h2>
        <p className="text-sm text-muted-foreground">
          Personalizá las imágenes que ven tus clientes.
        </p>
      </div>
      <div className="grid max-w-3xl items-start gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        {options.map((o) => (
          <div
            key={o.key}
            className="flex min-w-0 flex-col gap-3 rounded-2xl border border-border p-4"
          >
            <h3 className="font-semibold">{o.label}</h3>
            <div className="flex min-w-0 items-center justify-center rounded-xl bg-muted/40 p-2 sm:h-52">
              <PharmacyBrandImage
                path={o.url}
                alt={`${o.label} de ${pharmacy.name}`}
                type={o.key}
                className={
                  o.key === "logo"
                    ? "aspect-square w-full max-w-44"
                    : "aspect-video w-full max-w-[336px]"
                }
              />
            </div>
            <p className="text-xs text-muted-foreground">
              {o.size} · JPEG, PNG y WebP
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={isLoading}
                onClick={() => setSlot(o.key)}
                className="cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
              >
                <ImagePlus className="size-4" />
                {o.url ? "Cambiar" : "Agregar"}
              </Button>
              {o.url && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading}
                  onClick={() => setRemoveSlot(o.key)}
                  className="cursor-pointer gap-2 rounded-xl text-red-600 dark:text-red-400"
                >
                  <Trash2 className="size-4" />
                  Eliminar
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="flex gap-2 rounded-xl bg-brand-soft p-3 text-xs text-brand-text">
        <Info className="size-4 shrink-0" />
        Las imágenes se publican al guardarlas. El editor conserva el formato
        correcto para cada sección.
      </div>
      {slot && (
        <ImageEditorDialog
          open
          category={slot === "logo" ? "pharmacy-logo" : "pharmacy-cover"}
          title={slot === "logo" ? "Editar logo" : "Editar portada"}
          onOpenChange={(open) => {
            if (!open) setSlot(null);
          }}
          onSave={(file) => save(slot, file)}
        />
      )}
      <Dialog
        open={removeSlot !== null}
        onOpenChange={(open) => {
          if (!open && !lock.current) setRemoveSlot(null);
        }}
      >
        <DialogContent
          showCloseButton={!isLoading}
          className="rounded-2xl sm:max-w-md"
          onEscapeKeyDown={(e) => {
            if (lock.current) e.preventDefault();
          }}
          onPointerDownOutside={(e) => {
            if (lock.current) e.preventDefault();
          }}
        >
          <DialogHeader>
            <DialogTitle>
              ¿Eliminar {removeSlot === "logo" ? "el logo" : "la portada"}?
            </DialogTitle>
            <DialogDescription>
              Dejará de mostrarse en el perfil público de la farmacia.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isLoading}
              onClick={() => setRemoveSlot(null)}
              className="cursor-pointer rounded-xl"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isLoading}
              onClick={() => void remove()}
              className="cursor-pointer gap-2 rounded-xl"
            >
              {isLoading && <LoaderCircle className="size-4 animate-spin" />}
              Eliminar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
