import {
  RotateCcw,
  RotateCw,
  RefreshCw,
  ZoomIn,
  ZoomOut,
  Move,
  ChevronDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import type { CropTransform } from "../utils/renderCrop";

interface ImageCropControlsProps {
  transform: CropTransform;
  disabled: boolean;

  onZoom: (value: number) => void;
  onPan: (x: number, y: number) => void;
  onRotate: (value: number) => void;
  onReset: () => void;
}

export function ImageCropControls({
  transform: t,
  disabled,
  onZoom,
  onPan,
  onRotate,
  onReset,
}: ImageCropControlsProps) {
  return (
    <div className="space-y-5">
      {/* Zoom */}

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Zoom</span>

          <span
            className="
              rounded-md bg-brand-soft
              px-2 py-1 text-xs font-semibold
              tabular-nums text-brand-text
            "
          >
            {Math.round(t.zoom * 100)}%
          </span>
        </div>

        <div className="flex items-center gap-3">
          <ZoomOut className="size-4 shrink-0 text-brand-text" />

          <input
            type="range"
            aria-label="Zoom"
            min={1}
            max={3}
            step={0.05}
            value={t.zoom}
            disabled={disabled}
            onChange={(event) => onZoom(Number(event.target.value))}
            className="
              min-w-0 flex-1
              cursor-pointer accent-brand
              disabled:cursor-not-allowed
            "
          />

          <ZoomIn className="size-4 shrink-0 text-brand-text" />
        </div>
      </div>

      {/* Rotation */}

      <div
        className="
          space-y-3 border-t
          border-slate-200 pt-4

          dark:border-slate-700
        "
      >
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">Rotación</span>

          <span className="text-xs tabular-nums text-muted-foreground">
            {t.rotation}°
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label="Girar a la izquierda"
            onClick={() => onRotate(-90)}
            className="
              cursor-pointer gap-2 rounded-xl

              border-slate-200 bg-white
              text-brand-text

              hover:bg-brand-soft
              hover:text-brand-text

              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            <RotateCcw className="size-4" />
            -90°
          </Button>

          <Button
            type="button"
            variant="outline"
            disabled={disabled}
            aria-label="Girar a la derecha"
            onClick={() => onRotate(90)}
            className="
              cursor-pointer gap-2 rounded-xl

              border-slate-200 bg-white
              text-brand-text

              hover:bg-brand-soft
              hover:text-brand-text

              dark:border-slate-700
              dark:bg-slate-800
            "
          >
            <RotateCw className="size-4" />
            +90°
          </Button>
        </div>
      </div>

      {/* Advanced positioning */}

      <details
        className="
          group border-t border-slate-200 pt-4

          dark:border-slate-700
        "
      >
        <summary
          className="
            flex cursor-pointer list-none
            items-center gap-2

            text-sm font-medium
            text-muted-foreground

            [&::-webkit-details-marker]:hidden
          "
        >
          <Move className="size-4" />
          Ajustar posición
          <ChevronDown
            className="
              ml-auto size-4
              transition-transform
              group-open:rotate-180
            "
          />
        </summary>

        <div className="space-y-4 pt-4">
          <label className="block space-y-2">
            <span className="text-xs text-muted-foreground">
              Posición horizontal
            </span>

            <input
              type="range"
              min={-1}
              max={1}
              step={0.025}
              value={t.panX}
              disabled={disabled}
              onChange={(event) => onPan(Number(event.target.value), t.panY)}
              className="block w-full accent-brand"
            />
          </label>

          <label className="block space-y-2">
            <span className="text-xs text-muted-foreground">
              Posición vertical
            </span>

            <input
              type="range"
              min={-1}
              max={1}
              step={0.025}
              value={t.panY}
              disabled={disabled}
              onChange={(event) => onPan(t.panX, Number(event.target.value))}
              className="block w-full accent-brand"
            />
          </label>
        </div>
      </details>

      {/* Reset */}

      <Button
        type="button"
        variant="ghost"
        disabled={disabled}
        onClick={onReset}
        className="
          w-full cursor-pointer
          justify-center gap-2

          rounded-xl text-brand-text

          hover:bg-brand-soft
          hover:text-brand-text
        "
      >
        <RefreshCw className="size-4" />
        Restablecer ajustes
      </Button>
    </div>
  );
}
