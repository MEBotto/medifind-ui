import { store } from "@/app/store";

import cartReducer, {
  addItem,
  setQuantity,
  removeItem,
  clearCart,
  replaceGuestCart,
  type CartItem,
  type CartState,
} from "./cartSlice";

import {
  initializeGuestCart,
  updateGuestCart,
  readGuestCart,
  readGuestCartClaim,
  hasPersistedGuestCart,
  subscribeGuestCart,
  type GuestCartSnapshot,
} from "./guestCartPersistence";

// Types

type GuestCartAction =
  | ReturnType<typeof addItem>
  | ReturnType<typeof setQuantity>
  | ReturnType<typeof removeItem>
  | ReturnType<typeof clearCart>;

type GuestCartErrorHandler = (error: unknown) => void;

// Initialization

let initializationPromise: Promise<GuestCartSnapshot> | null = null;

// State helpers

function createGuestState(items: CartItem[]): CartState {
  return {
    ownerId: null,

    batchId: null,
    guestBatchId: null,

    items,
    guestItems: [],

    parkedCarts: {},

    pendingMerge: null,

    syncStatus: "idle",
    syncError: null,
  };
}

function isGuestSession(): boolean {
  const { auth, cart } = store.getState();

  return auth.initialized && auth.session === null && cart.ownerId === null;
}

function assertGuestSession(generation: number): void {
  const { auth } = store.getState();

  if (!isGuestSession() || auth.generation !== generation) {
    throw new Error("Session changed during guest cart operation.");
  }
}

// Snapshot helpers

function getVisibleSnapshot(snapshot: GuestCartSnapshot): GuestCartSnapshot {
  if (snapshot.batchId && readGuestCartClaim(snapshot.batchId)) {
    return {
      revision: snapshot.revision,

      batchId: null,

      items: [],
    };
  }

  return snapshot;
}

function applySnapshot(snapshot: GuestCartSnapshot): GuestCartSnapshot {
  const visibleSnapshot = getVisibleSnapshot(snapshot);

  store.dispatch(replaceGuestCart(visibleSnapshot));

  return visibleSnapshot;
}

export function refreshGuestCart(): GuestCartSnapshot {
  const snapshot = readGuestCart();

  return applySnapshot(snapshot);
}

// Bootstrap

export function bootstrapGuestCart(): Promise<GuestCartSnapshot> {
  if (initializationPromise) {
    return initializationPromise;
  }

  const initialize = async () => {
    if (hasPersistedGuestCart()) {
      return refreshGuestCart();
    }

    const { cart } = store.getState();

    const items = cart.ownerId === null ? cart.items : cart.guestItems;

    const batchId = cart.ownerId === null ? cart.batchId : cart.guestBatchId;

    await initializeGuestCart(items, batchId);

    // Read the latest shared state instead of
    // applying a potentially outdated snapshot.

    return refreshGuestCart();
  };

  const current = initialize();

  initializationPromise = current;

  const cleanup = () => {
    if (initializationPromise === current) {
      initializationPromise = null;
    }
  };

  void current.then(cleanup, cleanup);

  return current;
}

// Guest cart mutations

async function executeGuestAction(
  action: GuestCartAction,
): Promise<GuestCartSnapshot> {
  if (!isGuestSession()) {
    throw new Error("Guest cart session is not available.");
  }

  const generation = store.getState().auth.generation;

  await bootstrapGuestCart();

  assertGuestSession(generation);

  await updateGuestCart((items) => {
    // This callback runs while holding
    // the shared guest cart lock.

    assertGuestSession(generation);

    const currentState = createGuestState(items);

    const nextState = cartReducer(currentState, action);

    return nextState.items;
  });

  // Refresh using the latest persisted snapshot.
  // Do not overwrite Redux with an older revision.

  return refreshGuestCart();
}

// Public mutations

export function addGuestCartItem(item: CartItem): Promise<GuestCartSnapshot> {
  return executeGuestAction(
    addItem({
      ...item,

      listingId: item.listingId.toLowerCase(),

      productId: item.productId.toLowerCase(),

      pharmacyId: item.pharmacyId.toLowerCase(),
    }),
  );
}

export function setGuestCartQuantity(
  listingId: string,
  quantity: number,
): Promise<GuestCartSnapshot> {
  return executeGuestAction(
    setQuantity({
      listingId: listingId.toLowerCase(),
      quantity,
    }),
  );
}

export function removeGuestCartItem(
  listingId: string,
): Promise<GuestCartSnapshot> {
  return executeGuestAction(removeItem(listingId.toLowerCase()));
}

export function clearGuestCart(): Promise<GuestCartSnapshot> {
  return executeGuestAction(clearCart());
}

// Cross-tab synchronization

export function subscribeGuestCartUpdates(
  onError?: GuestCartErrorHandler,
): () => void {
  return subscribeGuestCart(() => {
    try {
      if (!hasPersistedGuestCart()) {
        return;
      }

      refreshGuestCart();
    } catch (error) {
      onError?.(error);
    }
  });
}
