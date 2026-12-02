import { cartApi } from "./cartApi";
import { store } from "@/app/store";
import { isCartSessionCurrent, type CartSessionSnapshot } from "./cartSession";

interface PendingIncrement {
  userId: string;
  listingId: string;
  quantity: number;
  idempotencyKey: string;
}
const key = (userId: string) => `medifind:cart:increment:${userId}`;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const changed = () =>
  window.dispatchEvent(new Event("medifind:cart:increment:changed"));
export function readPendingIncrement(userId: string): PendingIncrement | null {
  const raw = localStorage.getItem(key(userId));
  if (raw === null) return null;
  const value = JSON.parse(raw) as PendingIncrement;
  if (
    !value ||
    value.userId !== userId ||
    typeof value.listingId !== "string" ||
    !uuid.test(value.listingId) ||
    typeof value.idempotencyKey !== "string" ||
    !uuid.test(value.idempotencyKey) ||
    !Number.isInteger(value.quantity) ||
    value.quantity < 1 ||
    value.quantity > 999
  )
    throw new Error("Invalid pending increment");
  return value;
}
export function hasPendingIncrement(userId: string): boolean {
  try {
    return readPendingIncrement(userId) !== null;
  } catch {
    return true;
  }
}
export function createPendingIncrement(
  userId: string,
  listingId: string,
  quantity: number,
): PendingIncrement {
  if (readPendingIncrement(userId))
    throw new Error("Increment already pending");
  if (
    !uuid.test(listingId) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 999
  )
    throw new Error("Invalid increment");
  const operation = {
    userId,
    listingId,
    quantity,
    idempotencyKey: crypto.randomUUID(),
  };
  localStorage.setItem(key(userId), JSON.stringify(operation));
  changed();
  if (readPendingIncrement(userId)?.idempotencyKey !== operation.idempotencyKey)
    throw new Error("Increment storage conflict");
  return operation;
}
function clearPendingIncrement(operation: PendingIncrement) {
  if (
    readPendingIncrement(operation.userId)?.idempotencyKey !==
    operation.idempotencyKey
  )
    throw new Error("Increment storage conflict");
  localStorage.removeItem(key(operation.userId));
  changed();
}
function isRejected(error: unknown): boolean {
  if (
    typeof error !== "object" ||
    error === null ||
    !("status" in error) ||
    error.status !== 409 ||
    !("data" in error)
  )
    return false;
  const data = error.data;
  return (
    typeof data === "object" &&
    data !== null &&
    "code" in data &&
    data.code === "CART_INCREMENT_REJECTED"
  );
}
// Caller must hold the cart operation lock.
export async function recoverPendingIncrement(
  snapshot: CartSessionSnapshot,
): Promise<"none" | "applied" | "rejected"> {
  if (!isCartSessionCurrent(snapshot)) throw new Error("Session changed");
  const operation = readPendingIncrement(snapshot.userId);
  if (!operation) return "none";
  try {
    await store
      .dispatch(
        cartApi.endpoints.incrementCartItem.initiate(
          { ...operation, generation: snapshot.generation },
          { track: false },
        ),
      )
      .unwrap();
  } catch (error) {
    if (!isRejected(error)) throw error;
    clearPendingIncrement(operation);
    return "rejected";
  }
  clearPendingIncrement(operation);
  return "applied";
}
