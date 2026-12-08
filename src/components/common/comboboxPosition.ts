export interface ComboboxRect {
  left: number;
  top: number;
  bottom: number;
  width: number;
}

/** Coordinates in the same viewport coordinate system as getBoundingClientRect. */
export function comboboxPosition(
  anchor: ComboboxRect,
  viewport: { left: number; top: number; width: number; height: number },
  desiredHeight: number,
) {
  const margin = 8;
  const gap = 6;
  const right = viewport.left + viewport.width - margin;
  const bottom = viewport.top + viewport.height - margin;
  const left = viewport.left + margin;
  const top = viewport.top + margin;
  const width = Math.min(anchor.width, Math.max(1, right - left));
  const below = Math.max(0, bottom - anchor.bottom - gap);
  const above = Math.max(0, anchor.top - gap - top);
  const opensAbove = below < desiredHeight && above > below;
  const maxHeight = opensAbove ? above : below;
  const height = Math.min(desiredHeight, maxHeight);
  return {
    left: Math.max(left, Math.min(anchor.left, right - width)),
    top: Math.max(
      top,
      opensAbove ? anchor.top - gap - height : anchor.bottom + gap,
    ),
    width,
    maxHeight,
  };
}
