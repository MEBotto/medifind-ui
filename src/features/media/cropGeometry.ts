export function imageRect(
  sourceWidth: number,
  sourceHeight: number,
  width: number,
  height: number,
  fit: "contain" | "cover",
  zoom: number,
  panX: number,
  panY: number,
) {
  const base =
    fit === "cover"
      ? Math.max(width / sourceWidth, height / sourceHeight)
      : Math.min(width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * base * zoom;
  const h = sourceHeight * base * zoom;
  return {
    width: w,
    height: h,
    x: (width - w) / 2 + (Math.max(0, w - width) / 2) * panX,
    y: (height - h) / 2 + (Math.max(0, h - height) / 2) * panY,
  };
}
export const clampPan = (n: number) => Math.max(-1, Math.min(1, n));
export const clampZoom = (n: number) => Math.max(1, Math.min(3, n));
export function rotatedSize(w: number, h: number, rotation: number) {
  return Math.abs(rotation % 180) === 90
    ? { width: h, height: w }
    : { width: w, height: h };
}
export function cropLayout(
  w: number,
  h: number,
  width: number,
  height: number,
  fit: "contain" | "cover",
  zoom: number,
  panX: number,
  panY: number,
  rotation: number,
) {
  const size = rotatedSize(w, h, rotation);
  const rect = imageRect(
    size.width,
    size.height,
    width,
    height,
    fit,
    clampZoom(zoom),
    clampPan(panX),
    clampPan(panY),
  );
  return {
    ...rect,
    scale: rect.width / size.width,
    overflowX: Math.max(0, rect.width - width),
    overflowY: Math.max(0, rect.height - height),
  };
}
