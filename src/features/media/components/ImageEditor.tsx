import { Check, ImageIcon, LoaderCircle, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { ImageCategory } from "../imagePresets";

import { useImageEditor } from "../hooks/useImageEditor";

import { ImageFileInput } from "./ImageFileInput";
import { ImageCropPreview } from "./ImageCropPreview";
import { ImageCropControls } from "./ImageCropControls";

interface ImageEditorProps {
  sourceFile?: File;
  category: ImageCategory;

  onSave: (file: Blob) => Promise<void>;
  onCancel?: () => void;

  disabled?: boolean;
}

export function ImageEditor({
  sourceFile,
  category,
  onSave,
  onCancel,
  disabled = false,
}: ImageEditorProps) {
  const editor = useImageEditor(category, onSave);

  const blocked = disabled || editor.busy || editor.decoding;

  const saving = disabled || editor.busy;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {/* Scrollable content */}

      <div
        className="
          catalog-scrollbar

          min-h-0 flex-1
          overflow-x-hidden overflow-y-auto
          overscroll-contain

          space-y-5 px-5 py-5 sm:px-6
        "
      >
        {/* Image selection */}

        {!editor.image && sourceFile && (
          <Button
            type="button"
            variant="outline"
            disabled={blocked}
            onClick={() => void editor.choose(sourceFile)}
            className="w-full rounded-xl"
          >
            Usar imagen actual
          </Button>
        )}
        {!editor.image && (
          <ImageFileInput
            onChoose={(file) => void editor.choose(file)}
            disabled={blocked}
            maxBytes={editor.preset.maxBytes}
          />
        )}

        {/* Decoding state */}

        {editor.decoding && (
          <div
            role="status"
            className="
              flex items-center justify-center
              gap-2 rounded-xl bg-brand-soft
              p-4 text-sm text-brand-text
            "
          >
            <LoaderCircle className="size-4 animate-spin" />
            Procesando imagen...
          </div>
        )}

        {/* Selected image */}

        {editor.image && (
          <>
            <div
              className="
                flex flex-wrap items-center
                justify-between gap-3

                rounded-xl border border-slate-200
                bg-slate-50/70 p-3

                dark:border-slate-800
                dark:bg-slate-800/40
              "
            >
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className="
                    flex size-10 shrink-0
                    items-center justify-center

                    rounded-xl bg-brand-soft
                    text-brand-text
                  "
                >
                  <ImageIcon className="size-5" />
                </div>

                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold">Imagen seleccionada</p>

                  <p className="text-xs text-muted-foreground">
                    {editor.image.naturalWidth} × {editor.image.naturalHeight}{" "}
                    px
                  </p>
                </div>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={blocked}
                onClick={editor.clearImage}
                className="
                  cursor-pointer gap-2
                  rounded-lg border-red-200
                  bg-white text-red-600

                  hover:border-red-300
                  hover:bg-red-50
                  hover:text-red-700

                  dark:border-red-900/60
                  dark:bg-red-950/20
                  dark:text-red-400
                  dark:hover:bg-red-950/40
                "
              >
                <Trash2 className="size-4" />
                Quitar imagen
              </Button>
            </div>

            {/* Editing workspace */}

            <div
              className="
                grid min-w-0 items-start gap-5

                md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]
              "
            >
              {/* Crop area */}

              <div className="min-w-0">
                <ImageCropPreview
                  image={editor.image}
                  preset={editor.preset}
                  transform={editor.transform}
                  disabled={blocked}
                  onPan={editor.pan}
                  onZoom={editor.zoom}
                />
              </div>

              {/* Editing controls */}

              <div
                className="
                  min-w-0 space-y-4

                  rounded-2xl border border-slate-200
                  bg-slate-50/60 p-4

                  dark:border-slate-800
                  dark:bg-slate-800/30
                "
              >
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold">Ajustes de imagen</h3>

                  <p className="text-xs text-muted-foreground">
                    Personalizá el encuadre y la orientación.
                  </p>
                </div>

                <ImageCropControls
                  transform={editor.transform}
                  disabled={blocked}
                  onPan={editor.pan}
                  onZoom={editor.zoom}
                  onRotate={editor.rotate}
                  onReset={editor.reset}
                />
              </div>
            </div>
          </>
        )}

        {/* Error */}

        {editor.error && (
          <div
            role="alert"
            className="
              rounded-xl border border-red-200
              bg-red-50 p-3

              text-sm text-red-700

              dark:border-red-900/50
              dark:bg-red-950/30
              dark:text-red-400
            "
          >
            {editor.error}
          </div>
        )}
      </div>

      {/* Fixed footer */}

      <footer
        className="
          flex shrink-0 flex-wrap
          items-center justify-between gap-3

          border-t border-slate-100
          bg-white px-5 py-4 sm:px-6

          dark:border-slate-800
          dark:bg-slate-900
        "
      >
        <div className="text-xs text-muted-foreground">
          <p className="font-medium">Resolución final</p>

          <p>
            {editor.preset.width} × {editor.preset.height} px
          </p>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          {onCancel && (
            <Button
              type="button"
              variant="outline"
              disabled={blocked}
              onClick={onCancel}
              className="
                h-10 cursor-pointer
                rounded-xl px-4
              "
            >
              Cancelar
            </Button>
          )}

          <Button
            type="button"
            disabled={blocked || !editor.image}
            onClick={() => void editor.save()}
            className="
              h-10 cursor-pointer gap-2

              rounded-xl bg-brand px-5
              text-brand-foreground shadow-sm

              hover:bg-brand-hover

              transition-all duration-200
              active:scale-[0.98]
              motion-reduce:transition-none
            "
          >
            {saving ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}

            {saving ? "Guardando..." : "Guardar imagen"}
          </Button>
        </div>
      </footer>
    </div>
  );
}
