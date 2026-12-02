export function imageRect(sourceWidth: number, sourceHeight: number, width: number, height: number,
  fit: 'contain' | 'cover', zoom: number, panX: number, panY: number) {
  const base = fit === 'cover' ? Math.max(width / sourceWidth, height / sourceHeight) : Math.min(width / sourceWidth, height / sourceHeight);
  const w = sourceWidth * base * zoom;
  const h = sourceHeight * base * zoom;
  return { width: w, height: h,
    x: (width - w) / 2 + Math.max(0, w - width) / 2 * panX,
    y: (height - h) / 2 + Math.max(0, h - height) / 2 * panY };
}
