import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Crop,
  ImagePlus,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageEditorDialog } from "@/features/media/components/ImageEditorDialog";
import { usePrivateImage } from "@/features/media/usePrivateImage";
import { moveReviewImage, type ReviewImageEntry } from "./reviewImageDraft";

function LocalPreview({ file }: { file: Blob }) {
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    const image = ref.current;
    if (!image) return;
    const url = URL.createObjectURL(file);
    image.src = url;
    return () => {
      image.removeAttribute("src");
      URL.revokeObjectURL(url);
    };
  }, [file]);
  return (
    <img ref={ref} alt="Imagen editada" className="size-full object-contain" />
  );
}
function ReviewImageCard({
  entry,
  index,
  count,
  disabled,
  append,
  move,
  edit,
  remove,
}: {
  entry: ReviewImageEntry;
  index: number;
  count: number;
  disabled: boolean;
  append: boolean;
  move: (to: number) => void;
  edit: (file?: File) => void;
  remove: () => void;
}) {
  const src = usePrivateImage(entry.file ? null : entry.image?.imageUrl);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const blocked = disabled || loading;
  async function recrop() {
    if (blocked || (!entry.file && !src)) return;

    setLoading(true);
    setError("");

    try {
      let blob: Blob | undefined = entry.file;

      if (!blob) {
        if (!src) throw new Error("Imagen no disponible");

        const response = await fetch(src);

        if (!response.ok) {
          throw new Error("No se pudo recuperar la imagen");
        }

        blob = await response.blob();
      }

      if (
        !blob ||
        !blob.size ||
        !["image/webp", "image/png", "image/jpeg"].includes(blob.type)
      ) {
        throw new Error("Formato de imagen inválido");
      }

      const file = new File([blob], "imagen-actual", {
        type: blob.type,
      });

      edit(file);
    } catch {
      setError(
        "No se pudo abrir la imagen actual. Podés reemplazarla por un archivo.",
      );
    } finally {
      setLoading(false);
    }
  }
  return (
    <div className="min-w-0 space-y-2 rounded-xl border border-border p-2">
      <div className="aspect-square overflow-hidden rounded-lg bg-white">
        {entry.file ? (
          <LocalPreview file={entry.file} />
        ) : src ? (
          <img
            src={src}
            alt={`Imagen propuesta ${index + 1}`}
            className="size-full object-contain"
          />
        ) : (
          <p className="grid size-full place-items-center p-2 text-center text-xs text-slate-600">
            Cargando imagen…
          </p>
        )}
      </div>
      <p className="text-xs font-medium text-muted-foreground">
        {index === 0 && !append ? "Imagen principal" : `Imagen ${index + 1}`}
        {entry.file ? " · Editada" : ""}
      </p>
      {!disabled && (
        <div className="flex flex-wrap gap-1">
          {!append && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-7 text-brand-text hover:bg-brand-soft"
              title="Elegir principal"
              aria-label="Elegir principal"
              disabled={blocked || index === 0}
              onClick={() => move(0)}
            >
              <Star className="size-4" />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            title="Mover atrás"
            aria-label="Mover atrás"
            disabled={blocked || index === 0}
            onClick={() => move(index - 1)}
          >
            <ArrowLeft className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            title="Mover adelante"
            aria-label="Mover adelante"
            disabled={blocked || index === count - 1}
            onClick={() => move(index + 1)}
          >
            <ArrowRight className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            title="Recortar imagen actual"
            aria-label="Recortar imagen actual"
            disabled={blocked || (!entry.file && !src)}
            onClick={() => void recrop()}
          >
            <Crop className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7"
            title="Reemplazar"
            aria-label="Reemplazar"
            disabled={blocked}
            onClick={() => edit()}
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="size-7 text-destructive"
            title="Quitar del borrador"
            aria-label="Quitar del borrador"
            disabled={blocked}
            onClick={remove}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
export function ReviewImageGallery({
  entries,
  onChange,
  disabled,
  append,
  limit = 5,
  onReset,
  changed,
}: {
  entries: ReviewImageEntry[];
  onChange: (entries: ReviewImageEntry[]) => void;
  disabled: boolean;
  append: boolean;
  limit?: number;
  onReset: () => void;
  changed: boolean;
}) {
  const [editing, setEditing] = useState<{
    key: string | null;
    file?: File;
  } | null>(null);
  const sequence = useRef(0);
  const locked = disabled || editing !== null;
  return (
    <section className="space-y-3 rounded-xl border border-border p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold">Imágenes propuestas</h3>
          <p className="text-xs text-muted-foreground">
            {entries.length}/{limit} ·{" "}
            {changed ? "Borrador modificado" : "Sin cambios locales"}
          </p>
        </div>
        {!disabled && changed && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={locked}
            onClick={onReset}
          >
            Restaurar originales
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {entries.map((entry, index) => (
          <ReviewImageCard
            key={entry.key}
            entry={entry}
            index={index}
            count={entries.length}
            disabled={locked}
            append={append}
            move={(to) => onChange(moveReviewImage(entries, index, to))}
            edit={(file) => setEditing({ key: entry.key, file })}
            remove={() => onChange(entries.filter((i) => i.key !== entry.key))}
          />
        ))}
        {!disabled && entries.length < limit && (
          <button
            type="button"
            disabled={locked}
            onClick={() => setEditing({ key: null })}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 text-sm text-brand-text hover:bg-brand-soft disabled:opacity-50"
          >
            <ImagePlus className="size-7" /> Agregar imagen
          </button>
        )}
      </div>
      {!entries.length && (
        <p className="text-xs text-muted-foreground">
          No hay imágenes seleccionadas.
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        {disabled
          ? "Vista de solo lectura. Las ediciones no se aplican al vincular o rechazar."
          : "Los cambios son locales hasta aprobar. JPEG, PNG o WebP · 800 × 800 px."}{" "}
        {append &&
          "Las imágenes se agregan al final de la galería oficial; se conserva la principal existente."}
      </p>
      {editing && (
        <ImageEditorDialog
          open
          category="product"
          title={editing.file ? "Recortar imagen actual" : "Seleccionar imagen"}
          sourceFile={editing.file}
          disabled={disabled}
          onOpenChange={(open) => {
            if (!open) setEditing(null);
          }}
          onSave={async (file) => {
            if (disabled) throw new Error("La revisión está bloqueada.");
            if (editing.key)
              onChange(
                entries.map((e) =>
                  e.key === editing.key ? { key: e.key, file } : e,
                ),
              );
            else if (entries.length < limit) {
              sequence.current += 1;
              onChange([
                ...entries,
                { key: `draft-${sequence.current}`, file },
              ]);
            } else throw new Error("Galería completa.");
          }}
        />
      )}
    </section>
  );
}
