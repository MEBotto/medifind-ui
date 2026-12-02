import { cropLayout } from "../cropGeometry";
import type { ImagePreset } from "../imagePresets";
export interface CropTransform {
  zoom: number;
  panX: number;
  panY: number;
  rotation: number;
}
export function renderCrop(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  preset: ImagePreset,
  transform: CropTransform,
  editor = false,
) {
  const { width, height, fit, shape } = preset;
  const { zoom, panX, panY, rotation } = transform;
  const rect = cropLayout(
    image.naturalWidth,
    image.naturalHeight,
    width,
    height,
    fit,
    zoom,
    panX,
    panY,
    rotation,
  );
  const margin = editor ? Math.round(Math.min(width, height) * 0.17) : 0;
  canvas.width = width + margin * 2;
  canvas.height = height + margin * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");
  ctx.fillStyle = editor ? "#1e293b" : "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (editor) {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(margin, margin, width, height);
  }
  ctx.save();
  ctx.translate(
    margin + rect.x + rect.width / 2,
    margin + rect.y + rect.height / 2,
  );
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.scale(rect.scale, rect.scale);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, -image.naturalWidth / 2, -image.naturalHeight / 2);
  ctx.restore();
  if (editor) {
    ctx.beginPath();
    ctx.rect(0, 0, canvas.width, canvas.height);
    if (shape === "round") {
      ctx.moveTo(margin + width, margin + height / 2);
      ctx.arc(
        margin + width / 2,
        margin + height / 2,
        width / 2,
        0,
        2 * Math.PI,
      );
    } else ctx.rect(margin, margin, width, height);
    ctx.fillStyle = "rgba(15, 23, 42, 0.68)";
    ctx.fill("evenodd");
    ctx.beginPath();
    if (shape === "round") {
      ctx.moveTo(margin + width, margin + height / 2);
      ctx.arc(
        margin + width / 2,
        margin + height / 2,
        width / 2,
        0,
        2 * Math.PI,
      );
    } else ctx.rect(margin, margin, width, height);
    ctx.strokeStyle = "white";
    ctx.lineWidth = Math.max(2, width / 250);
    ctx.stroke();
  }
}
export async function exportCrop(
  image: HTMLImageElement,
  preset: ImagePreset,
  transform: CropTransform,
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  renderCrop(canvas, image, preset, transform);
  for (const quality of [0.92, 0.82, 0.7]) {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );
    if (
      blob &&
      ["image/webp", "image/png", "image/jpeg"].includes(blob.type) &&
      blob.size <= preset.maxBytes
    )
      return blob;
  }
  throw new Error("No se pudo exportar la imagen dentro del tamaño permitido.");
}
