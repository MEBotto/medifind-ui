export function pharmacyMediaUrl(path?: string | null): string | undefined {
  if (
    !path ||
    !/^\/api\/media\/public\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      path,
    )
  )
    return undefined;
  const base = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");
  return base + path.slice(4);
}
