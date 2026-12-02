import type { CartItem } from "./cartSlice";

export interface GuestCartSnapshot {
  batchId: string | null;
  revision: number;
  items: CartItem[];
}

export interface GuestCartClaim {
  userId: string;
  batchId: string;
}

const STORAGE_KEY = "medifind:cart:guest:v1";
const LOCK_KEY = "medifind:cart:guest:lock";
const CHANGE_EVENT = "medifind:cart:guest:changed";
const CLAIM_PREFIX = "medifind:cart:guest:claim:";

const MAX_ITEMS = 100;
const MAX_QUANTITY = 999;

function emptySnapshot(): GuestCartSnapshot {
  return {
    batchId: null,
    revision: 0,
    items: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  );
}

function isCartItem(value: unknown): value is CartItem {
  if (!isRecord(value)) return false;

  return (
    isUuid(value.listingId) &&
    isUuid(value.productId) &&
    isUuid(value.pharmacyId) &&
    typeof value.name === "string" &&
    value.name.trim().length > 0 &&
    typeof value.pharmacyName === "string" &&
    value.pharmacyName.trim().length > 0 &&
    typeof value.quantity === "number" &&
    Number.isInteger(value.quantity) &&
    value.quantity >= 1 &&
    value.quantity <= MAX_QUANTITY &&
    typeof value.unitPriceCents === "number" &&
    Number.isSafeInteger(value.unitPriceCents) &&
    value.unitPriceCents >= 0 &&
    (value.image == null || typeof value.image === "string") &&
    (value.presentation == null || typeof value.presentation === "string") &&
    (value.hasUnknownPrice === undefined ||
      typeof value.hasUnknownPrice === "boolean") &&
    (value.available === undefined || typeof value.available === "boolean") &&
    (value.sufficientStock === undefined ||
      typeof value.sufficientStock === "boolean") &&
    (value.stock == null ||
      (typeof value.stock === "number" &&
        Number.isSafeInteger(value.stock) &&
        value.stock >= 0))
  );
}

function validateItems(items: unknown): CartItem[] {
  if (!Array.isArray(items) || items.length > MAX_ITEMS) {
    throw new Error("Invalid guest cart items.");
  }

  const seen = new Set<string>();

  return items.map((item) => {
    if (!isCartItem(item)) {
      throw new Error("Invalid guest cart item.");
    }

    const listingId = item.listingId.toLowerCase();

    if (seen.has(listingId)) {
      throw new Error("Duplicated guest cart listing.");
    }

    seen.add(listingId);

    return {
      ...item,

      listingId,
      productId: item.productId.toLowerCase(),
      pharmacyId: item.pharmacyId.toLowerCase(),

      unitPriceCents: item.hasUnknownPrice ? 0 : item.unitPriceCents,
    };
  });
}

function validateSnapshot(value: unknown): GuestCartSnapshot {
  if (!isRecord(value)) {
    throw new Error("Invalid guest cart snapshot.");
  }

  if (
    typeof value.revision !== "number" ||
    !Number.isSafeInteger(value.revision) ||
    value.revision < 0
  ) {
    throw new Error("Invalid guest cart revision.");
  }

  const items = validateItems(value.items);

  if (items.length > 0 && !isUuid(value.batchId)) {
    throw new Error("Invalid guest cart batch.");
  }

  if (items.length === 0 && value.batchId !== null) {
    throw new Error("Invalid empty guest cart batch.");
  }

  return {
    batchId: items.length > 0 ? (value.batchId as string).toLowerCase() : null,

    revision: value.revision,

    items,
  };
}

function getClaimKey(batchId: string): string {
  return `${CLAIM_PREFIX}${batchId.toLowerCase()}`;
}

export function readGuestCartClaim(batchId: string): GuestCartClaim | null {
  if (!isUuid(batchId)) {
    throw new Error("Invalid guest cart batch ID.");
  }

  const normalizedBatchId = batchId.toLowerCase();

  const raw = localStorage.getItem(getClaimKey(normalizedBatchId));

  if (raw === null) {
    return null;
  }

  const value: unknown = JSON.parse(raw);

  if (
    !isRecord(value) ||
    !isUuid(value.userId) ||
    !isUuid(value.batchId) ||
    value.batchId.toLowerCase() !== normalizedBatchId
  ) {
    throw new Error("Invalid guest cart claim.");
  }

  return {
    userId: value.userId.toLowerCase(),
    batchId: normalizedBatchId,
  };
}

export function isGuestCartClaimed(batchId: string): boolean {
  return readGuestCartClaim(batchId) !== null;
}

export function supportsGuestCartLocks(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.locks?.request === "function"
  );
}

export function hasPersistedGuestCart(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

export function readGuestCart(): GuestCartSnapshot {
  const raw = localStorage.getItem(STORAGE_KEY);

  if (raw === null) {
    return emptySnapshot();
  }

  return validateSnapshot(JSON.parse(raw));
}

function notifyGuestCartChanged(): void {
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function writeGuestCart(snapshot: GuestCartSnapshot): GuestCartSnapshot {
  const normalized = validateSnapshot(snapshot);

  const serialized = JSON.stringify(normalized);

  localStorage.setItem(STORAGE_KEY, serialized);

  if (localStorage.getItem(STORAGE_KEY) !== serialized) {
    throw new Error("Could not persist guest cart.");
  }

  notifyGuestCartChanged();

  return normalized;
}

function nextRevision(revision: number): number {
  const next = revision + 1;

  if (!Number.isSafeInteger(next)) {
    throw new Error("Guest cart revision limit reached.");
  }

  return next;
}

export async function withGuestCartLock<T>(
  operation: () => T | Promise<T>,
): Promise<T> {
  if (!supportsGuestCartLocks()) {
    throw new Error("Shared guest cart locking is not available.");
  }

  return navigator.locks.request(LOCK_KEY, { mode: "exclusive" }, operation);
}

export async function initializeGuestCart(
  items: CartItem[],
  batchId?: string | null,
): Promise<GuestCartSnapshot> {
  return withGuestCartLock(() => {
    if (hasPersistedGuestCart()) {
      return readGuestCart();
    }

    const normalized = validateItems(items);

    const normalizedBatchId =
      normalized.length > 0
        ? isUuid(batchId)
          ? batchId.toLowerCase()
          : crypto.randomUUID()
        : null;

    return writeGuestCart({
      revision: 1,

      batchId: normalizedBatchId,

      items: normalized,
    });
  });
}

export async function updateGuestCart(
  updater: (items: CartItem[]) => CartItem[],
): Promise<GuestCartSnapshot> {
  return withGuestCartLock(() => {
    if (!hasPersistedGuestCart()) {
      throw new Error("Guest cart is not initialized.");
    }

    const current = readGuestCart();

    if (current.batchId && isGuestCartClaimed(current.batchId)) {
      throw new Error("Guest cart transfer is pending.");
    }

    const items = validateItems(
      updater(current.items.map((item) => ({ ...item }))),
    );

    if (JSON.stringify(items) === JSON.stringify(current.items)) {
      return current;
    }

    return writeGuestCart({
      revision: nextRevision(current.revision),

      batchId: items.length > 0 ? crypto.randomUUID() : null,

      items,
    });
  });
}

/**
 * Must be called while holding the guest cart lock.
 */
export function saveGuestCartClaimLocked(
  claim: GuestCartClaim,
): GuestCartClaim {
  if (!isUuid(claim.userId) || !isUuid(claim.batchId)) {
    throw new Error("Invalid guest cart claim.");
  }

  const normalized: GuestCartClaim = {
    userId: claim.userId.toLowerCase(),
    batchId: claim.batchId.toLowerCase(),
  };

  const existing = readGuestCartClaim(normalized.batchId);

  if (existing) {
    if (existing.userId !== normalized.userId) {
      throw new Error("Guest cart belongs to another customer.");
    }

    return existing;
  }

  const current = readGuestCart();

  if (current.batchId !== normalized.batchId) {
    throw new Error("Guest cart batch changed.");
  }

  const key = getClaimKey(normalized.batchId);

  const serialized = JSON.stringify(normalized);

  localStorage.setItem(key, serialized);

  if (localStorage.getItem(key) !== serialized) {
    throw new Error("Could not persist guest cart claim.");
  }

  notifyGuestCartChanged();

  return normalized;
}

/**
 * Must be called while holding the guest cart lock.
 * The caller must persist the pending merge first.
 */
export function clearGuestCartBatchLocked(
  batchId: string,
  userId: string,
): boolean {
  const current = readGuestCart();

  if (current.batchId !== batchId.toLowerCase()) {
    return false;
  }

  const claim = readGuestCartClaim(batchId);

  if (!claim || claim.userId !== userId.toLowerCase()) {
    throw new Error("Guest cart claim does not match customer.");
  }

  writeGuestCart({
    revision: nextRevision(current.revision),

    batchId: null,

    items: [],
  });

  return true;
}

export async function clearGuestCartBatch(batchId: string): Promise<boolean> {
  return withGuestCartLock(() => {
    const claim = readGuestCartClaim(batchId);

    if (!claim) {
      return false;
    }

    return clearGuestCartBatchLocked(batchId, claim.userId);
  });
}

export function subscribeGuestCart(listener: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (
      event.storageArea === localStorage &&
      (event.key === STORAGE_KEY ||
        event.key === null ||
        event.key?.startsWith(CLAIM_PREFIX))
    ) {
      listener();
    }
  };

  window.addEventListener("storage", handleStorage);

  window.addEventListener(CHANGE_EVENT, listener);

  return () => {
    window.removeEventListener("storage", handleStorage);

    window.removeEventListener(CHANGE_EVENT, listener);
  };
}
