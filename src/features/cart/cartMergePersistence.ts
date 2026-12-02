import type { PendingCartMerge } from "./cartSlice";

const STORAGE_PREFIX = "medifind:cart:pending-merge:";

const MAX_ITEMS = 100;
const MAX_QUANTITY = 999;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getStorageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}

export function sanitizePendingCartMerge(
  value: unknown,
  userId: string,
): PendingCartMerge | null {
  if (
    !isUuid(userId) ||
    !isRecord(value) ||
    value.userId !== userId ||
    !isUuid(value.idempotencyKey) ||
    !Array.isArray(value.items) ||
    value.items.length === 0 ||
    value.items.length > MAX_ITEMS
  ) {
    return null;
  }

  const listingIds = new Set<string>();

  const items: PendingCartMerge["items"] = [];

  for (const item of value.items) {
    if (
      !isRecord(item) ||
      !isUuid(item.listingId) ||
      typeof item.quantity !== "number" ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > MAX_QUANTITY
    ) {
      return null;
    }

    const listingId = item.listingId.toLowerCase();

    if (listingIds.has(listingId)) {
      return null;
    }

    listingIds.add(listingId);

    items.push({
      listingId,
      quantity: item.quantity,
    });
  }

  items.sort((a, b) => a.listingId.localeCompare(b.listingId));

  return {
    userId,

    idempotencyKey: value.idempotencyKey,

    items,
  };
}

export function readPendingCartMerge(userId: string): PendingCartMerge | null {
  const raw = localStorage.getItem(getStorageKey(userId));

  if (raw === null) {
    return null;
  }

  const parsed: unknown = JSON.parse(raw);

  const operation = sanitizePendingCartMerge(parsed, userId);

  if (!operation) {
    throw new Error("La sincronización pendiente del carrito no es válida.");
  }

  return operation;
}

export function savePendingCartMerge(
  operation: PendingCartMerge,
): PendingCartMerge {
  const normalized = sanitizePendingCartMerge(operation, operation.userId);

  if (!normalized) {
    throw new Error("No se pudo preparar la sincronización del carrito.");
  }

  const existing = readPendingCartMerge(operation.userId);

  if (existing) {
    if (
      existing.idempotencyKey !== normalized.idempotencyKey ||
      JSON.stringify(existing.items) !== JSON.stringify(normalized.items)
    ) {
      throw new Error("Ya existe otra sincronización pendiente.");
    }

    return existing;
  }

  const key = getStorageKey(operation.userId);

  const serialized = JSON.stringify(normalized);

  localStorage.setItem(key, serialized);

  // Verify that the operation was stored
  // before allowing the remote request.

  if (localStorage.getItem(key) !== serialized) {
    throw new Error("No se pudo verificar la persistencia del carrito.");
  }

  return normalized;
}

export function createPendingCartMerge(
  userId: string,

  items: PendingCartMerge["items"],
): PendingCartMerge {
  const existing = readPendingCartMerge(userId);

  if (existing) {
    return existing;
  }

  return savePendingCartMerge({
    userId,

    idempotencyKey: crypto.randomUUID(),

    items,
  });
}

export function clearPendingCartMerge(
  userId: string,
  idempotencyKey: string,
): void {
  const existing = readPendingCartMerge(userId);

  if (!existing || existing.idempotencyKey !== idempotencyKey) {
    return;
  }

  localStorage.removeItem(getStorageKey(userId));
}
