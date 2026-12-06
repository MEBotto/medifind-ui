import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageEditorDialog } from "./ImageEditorDialog";

function DraftPreview({ file }: { file: Blob }) {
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
    <img
      ref={ref}
      alt="Vista previa de producto"
      className="aspect-square w-full rounded-lg bg-white object-contain"
    />
  );
}

export function ProductImageDraftGallery({
  files,
  onChange,
  disabled = false,
  limit = 5,
  invalid = false,
}: {
  files: Blob[];
  onChange: (files: Blob[]) => void;
  disabled?: boolean;
  limit?: number;
  invalid?: boolean;
}) {
  const [editing, setEditing] = useState<number | null>(null);
  function move(index: number, target: number) {
    const next = [...files];
    const [file] = next.splice(index, 1);
    next.splice(target, 0, file);
    onChange(next);
  }
  return (
    <section
      className={`min-w-0 space-y-3 rounded-xl border p-3 ${invalid ? "border-red-500" : "border-border"}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold">Imágenes del producto</h3>
        <span className="text-xs text-muted-foreground">
          {files.length}/{limit}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {files.map((file, index) => (
          <div
            key={index}
            className="min-w-0 space-y-1 rounded-xl border border-border p-2"
          >
            <DraftPreview file={file} />
            <p className="truncate text-xs text-muted-foreground">
              {index === 0 ? "Imagen principal" : `Imagen ${index + 1}`}
            </p>
            <div className="flex flex-wrap gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Elegir como principal"
                title="Elegir como principal"
                className="size-7 cursor-pointer text-brand-text hover:bg-brand-soft"
                disabled={disabled || index === 0}
                onClick={() => move(index, 0)}
              >
                <Star className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Mover hacia atrás"
                title="Mover hacia atrás"
                className="size-7 cursor-pointer"
                disabled={disabled || index === 0}
                onClick={() => move(index, index - 1)}
              >
                <ArrowLeft className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Mover hacia adelante"
                title="Mover hacia adelante"
                className="size-7 cursor-pointer"
                disabled={disabled || index === files.length - 1}
                onClick={() => move(index, index + 1)}
              >
                <ArrowRight className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Reemplazar imagen"
                title="Reemplazar imagen"
                className="size-7 cursor-pointer"
                disabled={disabled}
                onClick={() => setEditing(index)}
              >
                <Pencil className="size-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Quitar imagen"
                title="Quitar imagen"
                className="size-7 cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/40"
                disabled={disabled}
                onClick={() => onChange(files.filter((_, i) => i !== index))}
              >
                <Trash2 className="size-3.5" />
              </Button>
            </div>
          </div>
        ))}
        {files.length < limit && (
          <button
            type="button"
            disabled={disabled}
            onClick={() => setEditing(files.length)}
            className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-brand/40 p-2 text-center text-brand-text hover:bg-brand-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="size-7" />
            <span className="text-xs font-medium">Agregar imagen</span>
          </button>
        )}
      </div>
      <p className="text-xs leading-relaxed text-muted-foreground">
        JPEG, PNG o WebP · hasta 10 MB por original · salida 800 × 800 px. La
        primera imagen será la principal si no existen imágenes oficiales.
      </p>
      {invalid && (
        <p
          role="alert"
          className="text-xs font-medium text-red-600 dark:text-red-400"
        >
          Agregá al menos una imagen.
        </p>
      )}
      <ImageEditorDialog
        open={editing !== null}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        category="product"
        title="Editar imagen del producto"
        disabled={disabled}
        onSave={async (blob) => {
          if (editing === null || disabled) return;
          const next = [...files];
          next[editing] = blob;
          if (next.length <= limit) onChange(next);
        }}
      />
    </section>
  );
}
