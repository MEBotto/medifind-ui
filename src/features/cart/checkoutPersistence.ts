import type {
  CheckoutPendingOperation,
  CheckoutRequest,
} from "@/features/orders/orderTypes";

const STORAGE_PREFIX = "medifind:checkout:pending:";
const CHECKOUT_CHANGED_EVENT = "medifind:checkout:changed";
const MAX_ITEMS = 100;
const MAX_QUANTITY = 999;
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getStorageKey(userId: string): string {
  return `${STORAGE_PREFIX}${userId}`;
}
function notifyCheckoutChanged(): void {
  if (typeof window !== "undefined")
    window.dispatchEvent(new Event(CHECKOUT_CHANGED_EVENT));
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_REGEX.test(value);
}
function isValidGroups(value: unknown): value is CheckoutRequest[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_ITEMS)
    return false;
  const pharmacyIds = new Set<string>();
  const listingIds = new Set<string>();
  let totalItems = 0;
  for (const group of value) {
    if (
      !isRecord(group) ||
      !isUuid(group.pharmacyId) ||
      !Array.isArray(group.items) ||
      group.items.length === 0
    )
      return false;
    const pharmacyId = group.pharmacyId.toLowerCase();
    if (pharmacyIds.has(pharmacyId)) return false;
    pharmacyIds.add(pharmacyId);
    for (const item of group.items) {
      if (
        !isRecord(item) ||
        !isUuid(item.listingId) ||
        typeof item.quantity !== "number" ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > MAX_QUANTITY
      )
        return false;
      const listingId = item.listingId.toLowerCase();
      if (listingIds.has(listingId)) return false;
      listingIds.add(listingId);
      if (++totalItems > MAX_ITEMS) return false;
    }
  }
  return true;
}
export function normalizeCheckoutGroups(
  groups: CheckoutRequest[],
): CheckoutRequest[] {
  return groups
    .map((group) => ({
      pharmacyId: group.pharmacyId.toLowerCase(),
      items: group.items
        .map((item) => ({
          listingId: item.listingId.toLowerCase(),
          quantity: item.quantity,
        }))
        .sort((a, b) => a.listingId.localeCompare(b.listingId)),
    }))
    .sort((a, b) => a.pharmacyId.localeCompare(b.pharmacyId));
}
export function readPendingCheckout(
  userId: string,
): CheckoutPendingOperation | null {
  const raw = localStorage.getItem(getStorageKey(userId));
  if (raw === null) return null;
  const parsed: unknown = JSON.parse(raw);
  if (
    !isRecord(parsed) ||
    parsed.userId !== userId ||
    !isUuid(parsed.idempotencyKey) ||
    !isValidGroups(parsed.groups) ||
    (parsed.mode !== undefined &&
      parsed.mode !== "direct" &&
      parsed.mode !== "cart")
  ) {
    throw new Error("La operación pendiente del checkout no es válida.");
  }
  return {
    userId,
    idempotencyKey: parsed.idempotencyKey,
    mode: parsed.mode === "cart" ? "cart" : "direct",
    groups: normalizeCheckoutGroups(parsed.groups),
  };
}
export function savePendingCheckout(operation: CheckoutPendingOperation): void {
  if (
    !isUuid(operation.userId) ||
    !isUuid(operation.idempotencyKey) ||
    !isValidGroups(operation.groups) ||
    (operation.mode !== "direct" && operation.mode !== "cart")
  )
    throw new Error("No se pudo preparar el checkout.");
  const normalized = {
    ...operation,
    groups: normalizeCheckoutGroups(operation.groups),
  };
  const existing = readPendingCheckout(operation.userId);
  if (existing) {
    if (
      existing.idempotencyKey !== normalized.idempotencyKey ||
      existing.mode !== normalized.mode ||
      JSON.stringify(existing.groups) !== JSON.stringify(normalized.groups)
    )
      throw new Error("Ya existe otra reserva pendiente.");
    return;
  }
  const key = getStorageKey(operation.userId);
  const serialized = JSON.stringify(normalized);
  localStorage.setItem(key, serialized);
  if (localStorage.getItem(key) !== serialized)
    throw new Error("No se pudo verificar el almacenamiento de la reserva.");
  notifyCheckoutChanged();
}
export function clearPendingCheckout(
  userId: string,
  idempotencyKey: string,
): void {
  const pending = readPendingCheckout(userId);
  if (!pending || pending.idempotencyKey !== idempotencyKey) return;
  const key = getStorageKey(userId);
  localStorage.removeItem(key);
  if (localStorage.getItem(key) !== null)
    throw new Error("No se pudo eliminar la reserva pendiente.");
  notifyCheckoutChanged();
}
export function createPendingCheckout(
  userId: string,
  groups: CheckoutRequest[],
): CheckoutPendingOperation {
  const existing = readPendingCheckout(userId);
  if (existing) return existing;
  if (!isValidGroups(groups))
    throw new Error("Los productos de la reserva no son válidos.");
  const operation: CheckoutPendingOperation = {
    userId,
    idempotencyKey: crypto.randomUUID(),
    mode: "cart",
    groups: normalizeCheckoutGroups(groups),
  };
  savePendingCheckout(operation);
  return operation;
}
