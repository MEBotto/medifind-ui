import type { PendingCartMerge } from "./cartSlice";

// Legacy carts have no identity. Derive a stable UUID from their canonical lines.
export async function getBatchId(
  items: PendingCartMerge["items"],
  batchId?: string | null,
): Promise<string> {
  if (batchId) return batchId;
  const canonical = items
    .map((i) => ({
      listingId: i.listingId.toLowerCase(),
      quantity: i.quantity,
    }))
    .sort((a, b) => a.listingId.localeCompare(b.listingId));
  const bytes = new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(JSON.stringify(canonical)),
    ),
  );
  bytes[6] = (bytes[6] & 15) | 64;
  bytes[8] = (bytes[8] & 63) | 128;
  const h = Array.from(bytes.slice(0, 16), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}
