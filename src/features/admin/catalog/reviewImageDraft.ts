import type { ProposalImage } from "./adminRequestsApi";

export type ReviewImageEntry = {
  key: string;
  image?: ProposalImage;
  file?: Blob;
};
export type ReviewImageDraft = {
  originalIds: string[];
  entries: ReviewImageEntry[];
};
export type ReviewImageSelection = {
  originalIds: string[];
  imageIds: string[];
};
export function initialImageDraft(images: ProposalImage[]): ReviewImageDraft {
  const ordered = [...images].sort((a, b) => a.position - b.position);
  return {
    originalIds: ordered.map((i) => i.id),
    entries: ordered.map((image) => ({ key: image.id, image })),
  };
}
export function moveReviewImage(
  entries: ReviewImageEntry[],
  from: number,
  to: number,
) {
  if (from < 0 || to < 0 || from >= entries.length || to >= entries.length)
    return entries;
  const next = [...entries];
  const [entry] = next.splice(from, 1);
  next.splice(to, 0, entry);
  return next;
}
export async function prepareReviewImages(
  draft: ReviewImageDraft,
  stage: (file: Blob) => Promise<string>,
): Promise<ReviewImageSelection> {
  if (draft.entries.length > 5)
    throw new Error("El máximo es de 5 imágenes propuestas.");
  const imageIds: string[] = [];
  for (const entry of draft.entries) {
    if (entry.file) imageIds.push(await stage(entry.file));
    else if (entry.image && draft.originalIds.includes(entry.image.id))
      imageIds.push(entry.image.id);
    else throw new Error("Imagen no válida. Volvé a abrir la solicitud.");
  }
  return { originalIds: draft.originalIds, imageIds };
}
