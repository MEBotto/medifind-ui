import { toast } from "sonner";

import { store, persistor } from "@/app/store";

import { cartApi } from "./cartApi";

import {
  restoreCartMerge,
  startCartSync,
  completeCartSync,
  failCartSync,
  type PendingCartMerge,
} from "./cartSlice";

import { runCartOperation } from "./cartOperationManager";

import {
  captureCartSession,
  isCartSessionCurrent,
  type CartSessionSnapshot,
} from "./cartSession";

import {
  readPendingCartMerge,
  savePendingCartMerge,
  clearPendingCartMerge,
  createPendingCartMerge,
} from "./cartMergePersistence";

import { readPendingCheckout } from "./checkoutPersistence";

import { recoverPendingIncrement } from "./cartIncrementPersistence";

import { bootstrapGuestCart, refreshGuestCart } from "./guestCartService";

import { claimGuestCart } from "./guestCartTransfer";

// Active synchronizations

const activeSynchronizations = new Map<string, Promise<void>>();

// Constants

const MAX_MERGES_PER_SYNC = 10;

// Session helpers

function getSynchronizationKey(snapshot: CartSessionSnapshot): string {
  return `${snapshot.userId}:${snapshot.generation}`;
}

function isCurrentOwner(snapshot: CartSessionSnapshot): boolean {
  return (
    isCartSessionCurrent(snapshot) &&
    store.getState().cart.ownerId === snapshot.userId
  );
}

function assertCurrentOwner(snapshot: CartSessionSnapshot): void {
  if (!isCurrentOwner(snapshot)) {
    throw new Error("Session changed during cart synchronization.");
  }
}

// Error helpers

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return "No pudimos sincronizar el carrito.";
}

// Remote cart

async function fetchRemoteCart(snapshot: CartSessionSnapshot): Promise<void> {
  assertCurrentOwner(snapshot);

  const request = store.dispatch(
    cartApi.endpoints.getCart.initiate(
      {
        userId: snapshot.userId,

        generation: snapshot.generation,
      },

      {
        subscribe: false,

        forceRefetch: true,
      },
    ),
  );

  await request.unwrap();

  assertCurrentOwner(snapshot);
}

// Pending operation recovery

async function recoverPendingOperations(
  snapshot: CartSessionSnapshot,
): Promise<void> {
  assertCurrentOwner(snapshot);

  if (readPendingCheckout(snapshot.userId)) {
    throw new Error(
      "Existe una reserva pendiente de confirmación. Recuperala antes de sincronizar el carrito.",
    );
  }

  const result = await recoverPendingIncrement(snapshot);

  assertCurrentOwner(snapshot);

  if (result === "rejected") {
    toast.warning("No se pudo recuperar un incremento pendiente", {
      description: "El carrito se actualizará con los productos disponibles.",
    });
  }
}

// Legacy merge recovery

function getLegacyPendingMerge(
  snapshot: CartSessionSnapshot,
): PendingCartMerge | null {
  assertCurrentOwner(snapshot);

  const { cart } = store.getState();

  const storedMerge = readPendingCartMerge(snapshot.userId);

  const stateMerge = cart.pendingMerge;

  // Recover an existing persistent operation.

  if (storedMerge && stateMerge) {
    if (
      storedMerge.idempotencyKey !== stateMerge.idempotencyKey ||
      JSON.stringify(storedMerge.items) !== JSON.stringify(stateMerge.items)
    ) {
      throw new Error("Conflicting pending cart merges.");
    }

    return storedMerge;
  }

  if (storedMerge) {
    return storedMerge;
  }

  // Recover an operation persisted by Redux.

  if (stateMerge) {
    savePendingCartMerge(stateMerge);

    return stateMerge;
  }

  // Recover products belonging to an older
  // version of the authenticated cart.

  if (cart.items.length === 0) {
    return null;
  }

  const items = cart.items
    .map((item) => ({
      listingId: item.listingId,

      quantity: item.quantity,
    }))
    .sort((a, b) => a.listingId.localeCompare(b.listingId));

  // Preserve the original batch identity.

  if (cart.batchId) {
    const pending: PendingCartMerge = {
      userId: snapshot.userId,

      idempotencyKey: cart.batchId,

      items,
    };

    savePendingCartMerge(pending);

    return pending;
  }

  // Compatibility with carts created before
  // persistent batch identifiers existed.

  return createPendingCartMerge(
    snapshot.userId,

    items,
  );
}

// Merge preparation

async function getNextPendingMerge(
  snapshot: CartSessionSnapshot,
): Promise<PendingCartMerge | null> {
  assertCurrentOwner(snapshot);

  const legacyMerge = getLegacyPendingMerge(snapshot);

  if (legacyMerge) {
    // Also recover an interrupted guest transfer
    // associated with the existing journal.

    const recoveredMerge = await claimGuestCart(
      snapshot.userId,

      snapshot.generation,
    );

    assertCurrentOwner(snapshot);

    return recoveredMerge ?? legacyMerge;
  }

  // Claim the current shared guest cart.
  // The merge journal is persisted before
  // the guest cart is cleared.

  const pending = await claimGuestCart(
    snapshot.userId,

    snapshot.generation,
  );

  assertCurrentOwner(snapshot);

  return pending;
}

// Merge execution

async function executePendingMerge(
  snapshot: CartSessionSnapshot,

  pending: PendingCartMerge,
): Promise<void> {
  assertCurrentOwner(snapshot);

  if (pending.userId !== snapshot.userId) {
    throw new Error("Pending cart merge belongs to another customer.");
  }

  // Restore the operation into Redux.

  store.dispatch(restoreCartMerge(pending));

  // Ensure both persistence mechanisms have
  // recorded the operation before sending it.

  savePendingCartMerge(pending);

  await persistor.flush();

  assertCurrentOwner(snapshot);

  const persisted = readPendingCartMerge(snapshot.userId);

  if (
    !persisted ||
    persisted.idempotencyKey !== pending.idempotencyKey ||
    JSON.stringify(persisted.items) !== JSON.stringify(pending.items)
  ) {
    throw new Error("Pending cart merge could not be verified.");
  }

  // Do not modify the cart while a checkout
  // remains unresolved.

  if (readPendingCheckout(snapshot.userId)) {
    throw new Error("Checkout confirmation is pending.");
  }

  // Execute the idempotent merge.

  const request = store.dispatch(
    cartApi.endpoints.mergeCart.initiate(
      {
        userId: snapshot.userId,

        generation: snapshot.generation,

        idempotencyKey: pending.idempotencyKey,

        items: pending.items,
      },

      {
        track: false,
      },
    ),
  );

  const response = await request.unwrap();

  assertCurrentOwner(snapshot);

  // Refresh the remote source of truth.

  await fetchRemoteCart(snapshot);

  assertCurrentOwner(snapshot);

  // Complete the Redux operation.

  store.dispatch(
    completeCartSync({
      userId: snapshot.userId,

      idempotencyKey: pending.idempotencyKey,
    }),
  );

  await persistor.flush();

  assertCurrentOwner(snapshot);

  const { cart } = store.getState();

  if (cart.pendingMerge !== null || cart.syncStatus !== "synced") {
    throw new Error("Cart merge completion could not be verified.");
  }

  // Only remove the journal after Redux
  // has successfully persisted completion.

  clearPendingCartMerge(
    snapshot.userId,

    pending.idempotencyKey,
  );

  // Refresh the shared guest cart mirror.

  refreshGuestCart();

  assertCurrentOwner(snapshot);

  // Notifications

  if (response.adjustments.length > 0) {
    toast.warning("Tu carrito fue actualizado", {
      description:
        "Algunos productos o cantidades fueron ajustados según su disponibilidad.",
    });

    return;
  }

  if (!response.replayed) {
    toast.success("Carrito sincronizado correctamente");
  }
}

// Main synchronization

async function synchronizeCart(snapshot: CartSessionSnapshot): Promise<void> {
  if (!isCurrentOwner(snapshot)) {
    return;
  }

  store.dispatch(startCartSync(snapshot.userId));

  try {
    // Initialize the shared guest cart before
    // attempting to claim its current batch.

    await bootstrapGuestCart();

    assertCurrentOwner(snapshot);

    // Recover checkout/increment operations
    // before merging additional products.

    await recoverPendingOperations(snapshot);

    assertCurrentOwner(snapshot);

    // Process pending legacy and guest batches.
    // Each merge has its own idempotency key.

    let processedMerges = 0;

    while (processedMerges < MAX_MERGES_PER_SYNC) {
      assertCurrentOwner(snapshot);

      const pending = await getNextPendingMerge(snapshot);

      assertCurrentOwner(snapshot);

      if (!pending) {
        // No pending operations remain.

        await fetchRemoteCart(snapshot);

        assertCurrentOwner(snapshot);

        store.dispatch(
          completeCartSync({
            userId: snapshot.userId,

            idempotencyKey: null,
          }),
        );

        await persistor.flush();

        return;
      }

      // Keep the UI blocked during subsequent
      // merges in the same synchronization.

      store.dispatch(startCartSync(snapshot.userId));

      await executePendingMerge(
        snapshot,

        pending,
      );

      processedMerges++;

      assertCurrentOwner(snapshot);

      store.dispatch(startCartSync(snapshot.userId));
    }

    // Prevent an unbounded synchronization
    // if other tabs keep creating new batches.

    throw new Error(
      "Existen nuevos productos pendientes de sincronización. Reintentá desde el carrito.",
    );
  } catch (error) {
    // Never update a different user's state.

    if (!isCurrentOwner(snapshot)) {
      return;
    }

    const message = getErrorMessage(error);

    store.dispatch(
      failCartSync({
        userId: snapshot.userId,

        message,
      }),
    );

    console.error("Cart synchronization failed:", error);

    toast.error("No pudimos sincronizar el carrito", {
      description:
        "Tus operaciones pendientes se conservarán. Podés reintentar desde el carrito.",
    });
  }
}

// Public synchronization request

export function requestCartSynchronization(userId: string): Promise<void> {
  const snapshot = captureCartSession(userId);

  if (!snapshot || !isCurrentOwner(snapshot)) {
    return Promise.resolve();
  }

  const key = getSynchronizationKey(snapshot);

  const existing = activeSynchronizations.get(key);

  if (existing) {
    return existing;
  }

  const current = runCartOperation(
    userId,

    "synchronization",

    async () => {
      if (!isCurrentOwner(snapshot)) {
        return;
      }

      await synchronizeCart(snapshot);
    },
  ).catch((error: unknown) => {
    if (!isCurrentOwner(snapshot)) {
      return;
    }

    store.dispatch(
      failCartSync({
        userId,

        message: getErrorMessage(error),
      }),
    );

    console.error("Cart synchronization operation failed:", error);

    toast.error("No pudimos iniciar la sincronización del carrito");
  });

  activeSynchronizations.set(
    key,

    current,
  );

  const cleanup = () => {
    if (activeSynchronizations.get(key) === current) {
      activeSynchronizations.delete(key);
    }
  };

  void current.then(cleanup, cleanup);

  return current;
}
