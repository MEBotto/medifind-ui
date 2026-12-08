export const PRODUCT_IMAGE_LIMIT = 8;

export function moveGalleryImage(
  ids: readonly string[],
  from: number,
  to: number,
): string[] {
  if (
    !Number.isInteger(from) ||
    !Number.isInteger(to) ||
    from < 0 ||
    to < 0 ||
    from >= ids.length ||
    to >= ids.length
  )
    return [...ids];
  const next = [...ids];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
