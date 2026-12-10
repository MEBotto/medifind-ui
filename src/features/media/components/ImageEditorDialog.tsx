import { useState } from "react";

import { Crop } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import type { ImageCategory } from "../imagePresets";

import { ImageEditor } from "./ImageEditor";

interface ImageEditorDialogProps {
  sourceFile?: File;
  open: boolean;
  onOpenChange: (open: boolean) => void;

  category: ImageCategory;
  title: string;

  onSave: (file: Blob) => Promise<void>;

  disabled?: boolean;
}

export function ImageEditorDialog({
  sourceFile,
  open,
  onOpenChange,
  category,
  title,
  onSave,
  disabled = false,
}: ImageEditorDialogProps) {
  const [saving, setSaving] = useState(false);

  const blocked = disabled || saving;

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!blocked) onOpenChange(value);
      }}
    >
      <DialogContent
        showCloseButton={!blocked}
        className="
          flex max-h-[90dvh] min-h-0
          flex-col gap-0 overflow-hidden

          rounded-3xl border-slate-200
          bg-white p-0 shadow-2xl

          sm:max-w-3xl

          dark:border-slate-800
          dark:bg-slate-900
        "
        onEscapeKeyDown={(event) => {
          if (blocked) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (blocked) event.preventDefault();
        }}
      >
        {/* Header */}

        <DialogHeader
          className="
            shrink-0 border-b
            border-slate-100

            px-5 py-5 pr-12 sm:px-6

            text-left

            dark:border-slate-800
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex size-12 shrink-0
                items-center justify-center

                rounded-2xl bg-brand-soft
                text-brand-text
              "
            >
              <Crop className="size-6" strokeWidth={1.8} />
            </div>

            <div className="min-w-0 space-y-1.5">
              <DialogTitle
                className="
                  text-lg font-semibold
                  tracking-tight sm:text-xl
                "
              >
                {title}
              </DialogTitle>

              <DialogDescription
                className="
                  text-sm leading-relaxed
                  text-muted-foreground
                "
              >
                Seleccioná una imagen y ajustá su encuadre antes de guardarla.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Editor */}

        {open && (
          <ImageEditor
            sourceFile={sourceFile}
            category={category}
            disabled={blocked}
            onCancel={() => onOpenChange(false)}
            onSave={async (file) => {
              setSaving(true);

              try {
                await onSave(file);

                onOpenChange(false);
              } finally {
                setSaving(false);
              }
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
