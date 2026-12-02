import { useEffect, useRef } from "react";
import type { PointerEvent } from "react";
import { cropLayout } from "../cropGeometry";
import type { ImagePreset } from "../imagePresets";
import { renderCrop, type CropTransform } from "../utils/renderCrop";
interface Props {
  image: HTMLImageElement;
  preset: ImagePreset;
  transform: CropTransform;
  disabled: boolean;
  onPan: (x: number, y: number) => void;
  onZoom: (value: number) => void;
}
export function ImageCropPreview({
  image,
  preset,
  transform,
  disabled,
  onPan,
  onZoom,
}: Props) {
  const surface = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    panX: number;
    panY: number;
  } | null>(null);
  useEffect(() => {
    if (surface.current)
      renderCrop(surface.current, image, preset, transform, true);
    if (preview.current) renderCrop(preview.current, image, preset, transform);
  }, [image, preset, transform]);
  useEffect(() => {
    const element = surface.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      if (disabled) return;
      event.preventDefault();
      onZoom(transform.zoom - Math.sign(event.deltaY) * 0.1);
    };
    element.addEventListener("wheel", wheel, { passive: false });
    return () => element.removeEventListener("wheel", wheel);
  }, [disabled, onZoom, transform.zoom]);
  function start(e: PointerEvent<HTMLCanvasElement>) {
    if (disabled || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      panX: transform.panX,
      panY: transform.panY,
    };
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const d = drag.current;
    if (disabled || !d || d.id !== e.pointerId) return;
    const r = e.currentTarget.getBoundingClientRect();
    const crop = cropLayout(
      image.naturalWidth,
      image.naturalHeight,
      preset.width,
      preset.height,
      preset.fit,
      transform.zoom,
      transform.panX,
      transform.panY,
      transform.rotation,
    );
    onPan(
      crop.overflowX
        ? d.panX +
            (2 * (e.clientX - d.x) * e.currentTarget.width) /
              r.width /
              crop.overflowX
        : 0,
      crop.overflowY
        ? d.panY +
            (2 * (e.clientY - d.y) * e.currentTarget.height) /
              r.height /
              crop.overflowY
        : 0,
    );
  }
  function stop() {
    drag.current = null;
  }
  return (
    <div className="min-w-0 space-y-3">
      {/* Crop workspace */}

      <div
        className="
        flex min-w-0 items-center justify-center

        overflow-hidden rounded-2xl
        bg-slate-900 p-2
      "
      >
        <canvas
          ref={surface}
          aria-label="Área de recorte de imagen"
          className="
          block max-h-[min(38dvh,320px)]
          max-w-full

          touch-none cursor-grab
          rounded-xl object-contain

          active:cursor-grabbing
        "
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={stop}
          onPointerCancel={stop}
          onLostPointerCapture={stop}
        />
      </div>

      <p
        className="
        text-center text-xs
        leading-relaxed text-muted-foreground
      "
      >
        Arrastrá la imagen para ajustar el encuadre y utilizá la rueda del mouse
        para hacer zoom.
      </p>

      {/* Final preview */}

      <div
        className="
        flex items-center gap-3

        rounded-xl border border-slate-200
        bg-slate-50/70 p-3

        dark:border-slate-800
        dark:bg-slate-800/40
      "
      >
        <canvas
          ref={preview}
          aria-label="Resultado final"
          className={`
          w-14 shrink-0 border
          border-sky-200 object-contain

          dark:border-sky-900

          ${preset.shape === "round" ? "rounded-full" : "rounded-lg"}
        `}
        />

        <div className="min-w-0 space-y-1">
          <p className="text-sm font-semibold">Vista previa final</p>

          <p className="text-xs text-muted-foreground">
            {preset.width} × {preset.height} px
          </p>
        </div>
      </div>
    </div>
  );
}
