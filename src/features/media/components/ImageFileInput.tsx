import { useId, useState } from "react";
import { ImagePlus } from "lucide-react";
export function ImageFileInput({
  onChoose,
  disabled,
  maxBytes,
}: {
  onChoose: (file?: File) => void;
  disabled: boolean;
  maxBytes: number;
}) {
  const id = useId();
  const [over, setOver] = useState(false);
  return (
    <label
      htmlFor={id}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (!disabled) onChoose(e.dataTransfer.files[0]);
      }}
      className={`flex flex-col items-center gap-2 rounded-2xl border border-dashed p-4 text-center focus-within:ring-2 focus-within:ring-brand/30 ${disabled ? "opacity-50" : "cursor-pointer hover:border-sky-400"} ${over ? "border-brand bg-brand-soft" : "border-sky-200 bg-sky-50/50 dark:border-sky-800 dark:bg-sky-950/20"}`}
    >
      <ImagePlus className="size-6 text-brand-text" />
      <span className="text-sm font-semibold">
        Seleccionar o arrastrar una imagen
      </span>
      <span className="text-xs text-muted-foreground">
        JPEG, PNG o WebP · Hasta {maxBytes / 1048576} MB
      </span>
      <input
        id={id}
        type="file"
        className="sr-only"
        accept="image/jpeg,image/png,image/webp"
        disabled={disabled}
        onChange={(e) => {
          onChoose(e.currentTarget.files?.[0]);
          e.currentTarget.value = "";
        }}
      />
    </label>
  );
}
