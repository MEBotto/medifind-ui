export function privateMediaEndpoint(path?: string | null): string | null {
  const match = path?.match(
    /^\/api\/media\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i,
  );
  return match ? "/media/" + match[1] : null;
}
