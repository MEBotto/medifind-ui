export type CartOperationType = "mutation" | "synchronization" | "checkout";
export interface CartOperationState {
  mutation: number;
  synchronization: number;
  checkout: number;
  total: number;
}
type Listener = () => void;
const LOCK_PREFIX = "medifind:cart:operation:";
const EMPTY_STATE: CartOperationState = Object.freeze({
  mutation: 0,
  synchronization: 0,
  checkout: 0,
  total: 0,
});
const operationStates = new Map<string, CartOperationState>();
const operationQueues = new Map<string, Promise<unknown>>();
const listeners = new Set<Listener>();
export const CART_REMOTE_CHANGED = "medifind:cart:remote-changed:";
function updateOperationState(
  userId: string,
  type: CartOperationType,
  delta: number,
): void {
  const previous = operationStates.get(userId) ?? EMPTY_STATE;
  const next = { ...previous, [type]: Math.max(0, previous[type] + delta) };
  next.total = next.mutation + next.synchronization + next.checkout;
  if (next.total === 0) operationStates.delete(userId);
  else operationStates.set(userId, Object.freeze(next));
  for (const listener of listeners) listener();
}
export function subscribeCartOperations(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
export function getCartOperationState(
  userId?: string | null,
): CartOperationState {
  return userId ? (operationStates.get(userId) ?? EMPTY_STATE) : EMPTY_STATE;
}
export function getEmptyCartOperationState(): CartOperationState {
  return EMPTY_STATE;
}
export function hasActiveCartOperations(userId: string): boolean {
  return getCartOperationState(userId).total > 0;
}
export function supportsCartWebLocks(): boolean {
  return (
    typeof navigator !== "undefined" &&
    typeof navigator.locks?.request === "function"
  );
}
async function executeWithBrowserLock<T>(
  userId: string,
  operation: () => Promise<T>,
): Promise<T> {
  if (!supportsCartWebLocks())
    throw new Error(
      "Este navegador no permite coordinar el carrito de forma segura. Usá un navegador compatible con Web Locks.",
    );
  return navigator.locks.request(
    `${LOCK_PREFIX}${userId}`,
    { mode: "exclusive" },
    async () => {
      try {
        return await operation();
      } finally {
        // Notify even on uncertain outcomes: the server may have committed.
        try {
          localStorage.setItem(
            `${CART_REMOTE_CHANGED}${userId}`,
            crypto.randomUUID(),
          );
        } catch {
          /* Focus refetch remains available. */
        }
      }
    },
  );
}
export function runCartOperation<T>(
  userId: string,
  type: CartOperationType,
  operation: () => Promise<T>,
): Promise<T> {
  if (!userId)
    return Promise.reject(
      new Error("A user ID is required to execute a cart operation."),
    );
  const previous = operationQueues.get(userId) ?? Promise.resolve();
  updateOperationState(userId, type, 1);
  const current = previous
    .catch(() => undefined)
    .then(() => executeWithBrowserLock(userId, operation));
  operationQueues.set(userId, current);
  const cleanup = () => {
    if (operationQueues.get(userId) === current) operationQueues.delete(userId);
    updateOperationState(userId, type, -1);
  };
  void current.then(cleanup, cleanup);
  return current;
}
