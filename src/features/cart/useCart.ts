import { toast } from "sonner";

import { useCallback, useMemo, useSyncExternalStore } from "react";

import { useAppDispatch, useAppSelector } from "@/app/hooks";

import { store } from "@/app/store";

import {
  selectCartItems,
  selectCartSyncStatus,
  selectCartSyncError,
  type CartItem,
} from "./cartSlice";

import { cartApi, useGetCartQuery } from "./cartApi";

import { mapRemoteCartItem } from "./cartMapper";

import { requestCartSynchronization } from "./cartSync";

import {
  runCartOperation,
  getCartOperationState,
} from "./cartOperationManager";

import { useCartOperations } from "./useCartOperations";

import {
  captureCartSession,
  isSyncedCartSession,
  type CartSessionSnapshot,
} from "./cartSession";

import {
  hasPendingIncrement,
  createPendingIncrement,
  recoverPendingIncrement,
} from "./cartIncrementPersistence";

import { readPendingCheckout } from "./checkoutPersistence";

import {
  addGuestCartItem,
  setGuestCartQuantity,
  removeGuestCartItem,
  clearGuestCart,
  bootstrapGuestCart,
} from "./guestCartService";

import {
  supportsGuestCartLocks,
  readGuestCart,
  readGuestCartClaim,
  subscribeGuestCart,
} from "./guestCartPersistence";

import type {
  CatalogProduct,
  ProductAvailability,
} from "@/features/catalog/catalogApi";

import { getProductName } from "@/features/catalog/utils/getProductName";

import { priceToCents } from "./priceToCents";

export { priceToCents } from "./priceToCents";

// Constants

const MAX_QUANTITY = 999;
const MAX_ITEMS = 100;

const MAX_UNIT_PRICE = Math.floor(
  Number.MAX_SAFE_INTEGER / (MAX_ITEMS * MAX_QUANTITY),
);

const EMPTY_ITEMS: CartItem[] = [];

// Types

type CartListing = Pick<
  ProductAvailability,
  "listingId" | "pharmacy" | "price" | "available"
> & {
  product: CatalogProduct;
};

// Pending operation protection

function hasPendingCheckout(userId: string): boolean {
  try {
    return readPendingCheckout(userId) !== null;
  } catch {
    return true;
  }
}

function hasPendingCartIncrement(userId: string): boolean {
  try {
    return hasPendingIncrement(userId);
  } catch {
    return true;
  }
}

function hasPendingRemoteOperations(userId: string): boolean {
  return hasPendingCheckout(userId) || hasPendingCartIncrement(userId);
}

function subscribePendingOperations(listener: () => void): () => void {
  window.addEventListener("storage", listener);

  window.addEventListener("medifind:cart:increment:changed", listener);

  window.addEventListener("medifind:checkout:changed", listener);

  return () => {
    window.removeEventListener("storage", listener);

    window.removeEventListener("medifind:cart:increment:changed", listener);

    window.removeEventListener("medifind:checkout:changed", listener);
  };
}

function getServerSnapshot(): boolean {
  return false;
}

function usePendingCheckoutProtection(userId?: string): boolean {
  const getSnapshot = useCallback(
    () => (userId ? hasPendingCheckout(userId) : false),

    [userId],
  );

  return useSyncExternalStore(
    subscribePendingOperations,
    getSnapshot,
    getServerSnapshot,
  );
}

function usePendingIncrementProtection(userId?: string): boolean {
  const getSnapshot = useCallback(
    () => (userId ? hasPendingCartIncrement(userId) : false),

    [userId],
  );

  return useSyncExternalStore(
    subscribePendingOperations,
    getSnapshot,
    getServerSnapshot,
  );
}

// Guest cart protection

function isGuestCartBlocked(): boolean {
  try {
    if (!supportsGuestCartLocks()) {
      return true;
    }

    const snapshot = readGuestCart();

    return Boolean(snapshot.batchId && readGuestCartClaim(snapshot.batchId));
  } catch {
    return true;
  }
}

function useGuestCartProtection(): boolean {
  return useSyncExternalStore(
    subscribeGuestCart,
    isGuestCartBlocked,
    getServerSnapshot,
  );
}

// Validation helpers

function isValidQuantity(quantity: number): boolean {
  return (
    Number.isSafeInteger(quantity) && quantity >= 1 && quantity <= MAX_QUANTITY
  );
}

function isValidStock(stock?: number | null): boolean {
  return stock == null || (Number.isSafeInteger(stock) && stock >= 0);
}

function isCurrentGuest(generation: number): boolean {
  const { auth, cart } = store.getState();

  return (
    auth.generation === generation &&
    auth.initialized &&
    !auth.session &&
    cart.ownerId === null
  );
}

// Guest mutation helpers

async function runGuestMutation(
  generation: number,

  operation: () => Promise<boolean>,
): Promise<boolean> {
  if (!isCurrentGuest(generation)) {
    return false;
  }

  try {
    await bootstrapGuestCart();

    if (!isCurrentGuest(generation) || isGuestCartBlocked()) {
      return false;
    }

    const result = await operation();

    return isCurrentGuest(generation) && result;
  } catch (error) {
    console.error("Guest cart mutation failed:", error);

    if (isCurrentGuest(generation)) {
      toast.error("No pudimos actualizar el carrito", {
        description: "Intentá nuevamente en unos segundos.",
      });
    }

    return false;
  }
}

// Remote cart helpers

async function fetchLatestRemoteItems(
  snapshot: CartSessionSnapshot,
): Promise<CartItem[]> {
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

  const response = await request.unwrap();

  return response.items.map(mapRemoteCartItem);
}

async function runRemoteMutation(
  userId: string,

  generation: number,

  operation: (
    isCurrent: () => boolean,

    snapshot: CartSessionSnapshot,
  ) => Promise<boolean>,
): Promise<boolean> {
  const snapshot = captureCartSession(userId);

  if (
    !snapshot ||
    snapshot.generation !== generation ||
    !isSyncedCartSession(snapshot)
  ) {
    return false;
  }

  const operationState = getCartOperationState(userId);

  if (
    operationState.checkout > 0 ||
    operationState.synchronization > 0 ||
    hasPendingRemoteOperations(userId)
  ) {
    return false;
  }

  try {
    return await runCartOperation(
      userId,

      "mutation",

      async () => {
        const isCurrent = () => isSyncedCartSession(snapshot);

        // Revalidate after acquiring
        // the shared browser lock.

        if (!isCurrent() || hasPendingRemoteOperations(userId)) {
          return false;
        }

        return operation(isCurrent, snapshot);
      },
    );
  } catch (error) {
    console.error("Remote cart mutation failed:", error);

    return false;
  }
}

// Price helpers

function hasSafePrice(item: CartItem): boolean {
  return (
    item.hasUnknownPrice !== true &&
    Number.isSafeInteger(item.unitPriceCents) &&
    item.unitPriceCents >= 0 &&
    item.unitPriceCents <= MAX_UNIT_PRICE
  );
}

function calculateTotalCents(items: CartItem[]): number {
  return items.reduce(
    (total, item) =>
      total + (hasSafePrice(item) ? item.unitPriceCents * item.quantity : 0),

    0,
  );
}

function normalizeCartPrice(item: CartItem): CartItem {
  if (hasSafePrice(item)) {
    return item;
  }

  return {
    ...item,

    unitPriceCents: 0,

    hasUnknownPrice: true,
  };
}

// Hook

export function useCart() {
  const dispatch = useAppDispatch();

  // Authentication

  const initialized = useAppSelector((state) => state.auth.initialized);

  const session = useAppSelector((state) => state.auth.session);

  const generation = useAppSelector((state) => state.auth.generation);

  const userId = session?.user.id;

  const isAuthenticated = Boolean(session);

  const isCustomer = session?.user.role === "CUSTOMER";

  const isRemoteCart = isAuthenticated && isCustomer;

  // Local state

  const localItems = useAppSelector(selectCartItems);

  const syncStatus = useAppSelector(selectCartSyncStatus);

  const syncError = useAppSelector(selectCartSyncError);

  const ownerId = useAppSelector((state) => state.cart.ownerId);

  // Shared operation state

  const {
    isMutating,
    isCheckingOut,
    isSynchronizing,
    isBusy,
    pendingOperations,
  } = useCartOperations();

  const checkoutPending = usePendingCheckoutProtection(
    isRemoteCart ? userId : undefined,
  );

  const incrementPending = usePendingIncrementProtection(
    isRemoteCart ? userId : undefined,
  );

  const guestCartBlocked = useGuestCartProtection();

  const isSynced =
    isRemoteCart && ownerId === userId && syncStatus === "synced";

  const isSyncing =
    isRemoteCart &&
    (syncStatus === "idle" || syncStatus === "syncing" || isSynchronizing);

  // Remote state

  const remoteQuery = useGetCartQuery(
    {
      userId: userId ?? "",

      generation,
    },

    {
      skip: !initialized || !isSynced,

      refetchOnMountOrArgChange: true,

      refetchOnFocus: true,

      refetchOnReconnect: true,
    },
  );

  // Unified cart items

  const remoteItems = useMemo(
    () =>
      remoteQuery.currentData?.items
        .map(mapRemoteCartItem)
        .map(normalizeCartPrice) ?? EMPTY_ITEMS,

    [remoteQuery.currentData],
  );

  const items = !initialized
    ? EMPTY_ITEMS
    : isRemoteCart
      ? isSynced
        ? remoteItems
        : ownerId === userId
          ? localItems
          : EMPTY_ITEMS
      : !isAuthenticated && ownerId === null && !guestCartBlocked
        ? localItems
        : EMPTY_ITEMS;

  // Derived state

  const quantity = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + item.quantity,

        0,
      ),

    [items],
  );

  const totalCents = useMemo(
    () => calculateTotalCents(items),

    [items],
  );

  const hasUnknownPrice = useMemo(
    () => items.some((item) => !hasSafePrice(item)),

    [items],
  );

  const hasKnownPrice = useMemo(
    () => items.some(hasSafePrice),

    [items],
  );

  const groups = useMemo(() => {
    const grouped = new Map<string, CartItem[]>();

    for (const item of items) {
      const group = grouped.get(item.pharmacyId) ?? [];

      group.push(item);

      grouped.set(item.pharmacyId, group);
    }

    return Array.from(
      grouped,

      ([pharmacyId, items]) => ({
        pharmacyId,

        items,

        totalCents: calculateTotalCents(items),

        hasUnknownPrice: items.some((item) => !hasSafePrice(item)),

        hasKnownPrice: items.some(hasSafePrice),
      }),
    );
  }, [items]);

  const productsCount = items.length;

  const pharmaciesCount = groups.length;

  const hasStockIssues = useMemo(
    () =>
      items.some(
        (item) =>
          item.available === false ||
          item.sufficientStock === false ||
          (item.stock != null && item.quantity > item.stock),
      ),

    [items],
  );

  // Loading and permissions

  const isLoading =
    !initialized ||
    isSyncing ||
    (isSynced &&
      !remoteQuery.currentData &&
      (remoteQuery.isLoading ||
        remoteQuery.isFetching ||
        remoteQuery.isUninitialized));

  const isError =
    (isRemoteCart &&
      (syncStatus === "error" || remoteQuery.isError || incrementPending)) ||
    (initialized && !isAuthenticated && guestCartBlocked);

  const canModify =
    initialized &&
    ((!isAuthenticated && ownerId === null && !guestCartBlocked) ||
      (isSynced &&
        Boolean(remoteQuery.currentData) &&
        !remoteQuery.isError &&
        !isBusy &&
        !checkoutPending &&
        !incrementPending));

  const canCheckout =
    canModify &&
    items.length > 0 &&
    !hasStockIssues &&
    !isBusy &&
    !checkoutPending &&
    !incrementPending;

  // Helpers

  function getItemQuantity(listingId: string): number {
    const normalizedId = listingId.toLowerCase();

    return items.find((item) => item.listingId === normalizedId)?.quantity ?? 0;
  }

  // Add products

  async function addListing(
    listing: CartListing,

    amount = 1,

    stock?: number | null,
  ): Promise<boolean> {
    if (
      !canModify ||
      !listing.available ||
      !listing.listingId ||
      !listing.product.id ||
      !listing.pharmacy.id ||
      !isValidQuantity(amount) ||
      !isValidStock(stock)
    ) {
      return false;
    }

    // Remote cart

    if (isRemoteCart && userId) {
      return runRemoteMutation(
        userId,

        generation,

        async (isCurrent, snapshot) => {
          try {
            createPendingIncrement(
              userId,

              listing.listingId,

              amount,
            );

            const result = await recoverPendingIncrement(snapshot);

            return isCurrent() && result === "applied";
          } catch {
            if (isCurrent()) {
              toast.warning("No pudimos confirmar el incremento", {
                description:
                  "Reintentá desde el carrito antes de agregar más productos.",
              });
            }

            return false;
          }
        },
      );
    }

    // Guest cart

    return runGuestMutation(
      generation,

      async () => {
        const listingId = listing.listingId.toLowerCase();

        const parsedPrice = priceToCents(listing.price);

        const unitPriceCents =
          parsedPrice !== null &&
          Number.isSafeInteger(parsedPrice) &&
          parsedPrice >= 0 &&
          parsedPrice <= MAX_UNIT_PRICE
            ? parsedPrice
            : null;

        const before = readGuestCart();

        const existing = before.items.find(
          (item) => item.listingId === listingId,
        );

        const previousQuantity = existing?.quantity ?? 0;

        const snapshot = await addGuestCartItem({
          listingId,

          productId: listing.product.id,

          pharmacyId: listing.pharmacy.id,

          pharmacyName: listing.pharmacy.name,

          name: getProductName(listing.product),

          image: listing.product.image,

          presentation: listing.product.presentation,

          unitPriceCents: unitPriceCents ?? 0,

          hasUnknownPrice: unitPriceCents === null,

          quantity: amount,

          available: listing.available,

          stock,
        });

        const currentQuantity =
          snapshot.items.find((item) => item.listingId === listingId)
            ?.quantity ?? 0;

        return currentQuantity === previousQuantity + amount;
      },
    );
  }

  async function addProduct(
    product: CatalogProduct,

    availability: ProductAvailability,

    amount = 1,

    stock?: number | null,
  ): Promise<boolean> {
    return addListing(
      {
        ...availability,

        product,
      },

      amount,

      stock,
    );
  }

  // Update quantity

  async function changeQuantity(
    listingId: string,

    newQuantity: number,
  ): Promise<boolean> {
    if (!canModify || !listingId || !isValidQuantity(newQuantity)) {
      return false;
    }

    // Remote cart

    if (isRemoteCart && userId) {
      return runRemoteMutation(
        userId,

        generation,

        async (isCurrent, snapshot) => {
          const latestItems = await fetchLatestRemoteItems(snapshot);

          if (!isCurrent() || hasPendingRemoteOperations(userId)) {
            return false;
          }

          const existing = latestItems.find(
            (item) => item.listingId === listingId,
          );

          // Do not recreate an item
          // removed by another operation.

          if (!existing) {
            return false;
          }

          if (existing.quantity === newQuantity) {
            return true;
          }

          const isIncreasing = newQuantity > existing.quantity;

          if (
            isIncreasing &&
            (existing.available === false || existing.sufficientStock === false)
          ) {
            return false;
          }

          const request = dispatch(
            cartApi.endpoints.setCartItemQuantity.initiate(
              {
                userId,

                generation: snapshot.generation,

                listingId,

                quantity: newQuantity,
              },

              {
                track: false,
              },
            ),
          );

          await request.unwrap();

          return isCurrent();
        },
      );
    }

    // Guest cart

    return runGuestMutation(
      generation,

      async () => {
        const normalizedId = listingId.toLowerCase();

        const snapshot = await setGuestCartQuantity(
          normalizedId,

          newQuantity,
        );

        return (
          snapshot.items.find((item) => item.listingId === normalizedId)
            ?.quantity === newQuantity
        );
      },
    );
  }

  // Remove product

  async function remove(listingId: string): Promise<boolean> {
    if (!canModify || !listingId) {
      return false;
    }

    // Remote cart

    if (isRemoteCart && userId) {
      return runRemoteMutation(
        userId,

        generation,

        async (isCurrent, snapshot) => {
          const request = dispatch(
            cartApi.endpoints.removeCartItem.initiate(
              {
                userId,

                generation: snapshot.generation,

                listingId,
              },

              {
                track: false,
              },
            ),
          );

          await request.unwrap();

          return isCurrent();
        },
      );
    }

    // Guest cart

    return runGuestMutation(
      generation,

      async () => {
        const normalizedId = listingId.toLowerCase();

        const snapshot = await removeGuestCartItem(normalizedId);

        return !snapshot.items.some((item) => item.listingId === normalizedId);
      },
    );
  }

  // Clear cart

  async function clear(): Promise<boolean> {
    if (!canModify) {
      return false;
    }

    // Remote cart

    if (isRemoteCart && userId) {
      return runRemoteMutation(
        userId,

        generation,

        async (isCurrent, snapshot) => {
          const request = dispatch(
            cartApi.endpoints.clearRemoteCart.initiate(
              {
                userId,

                generation: snapshot.generation,
              },

              {
                track: false,
              },
            ),
          );

          await request.unwrap();

          return isCurrent();
        },
      );
    }

    // Guest cart

    return runGuestMutation(
      generation,

      async () => {
        const snapshot = await clearGuestCart();

        return snapshot.items.length === 0;
      },
    );
  }

  // Retry synchronization

  async function retry(): Promise<void> {
    // Guest cart recovery

    if (!isAuthenticated) {
      try {
        await bootstrapGuestCart();

        if (isGuestCartBlocked()) {
          toast.warning("El carrito local no está disponible", {
            description:
              "Puede existir una transferencia pendiente o un problema con el almacenamiento.",
          });
        }
      } catch {
        toast.error("No pudimos recuperar el carrito local");
      }

      return;
    }

    // Remote cart recovery

    if (!isRemoteCart || !userId) {
      return;
    }

    const snapshot = captureCartSession(userId);

    if (!snapshot || snapshot.generation !== generation) {
      return;
    }

    const operationState = getCartOperationState(userId);

    if (operationState.checkout > 0 || operationState.mutation > 0) {
      return;
    }

    const cart = store.getState().cart;

    if (cart.syncStatus !== "synced") {
      await requestCartSynchronization(userId);

      return;
    }

    if (!isSyncedCartSession(snapshot)) {
      return;
    }

    try {
      await runCartOperation(
        userId,

        "mutation",

        async () => {
          if (!isSyncedCartSession(snapshot) || hasPendingCheckout(userId)) {
            return;
          }

          const result = await recoverPendingIncrement(snapshot);

          if (!isSyncedCartSession(snapshot)) {
            return;
          }

          if (result === "applied") {
            toast.success("Incremento recuperado");
          }

          if (result === "rejected") {
            toast.warning("El incremento fue rechazado");
          }

          await fetchLatestRemoteItems(snapshot);
        },
      );
    } catch {
      if (isSyncedCartSession(snapshot)) {
        toast.error("No pudimos recuperar el carrito");
      }
    }
  }

  // Public interface

  return {
    // Cart data

    items,
    quantity,
    totalCents,
    groups,

    productsCount,
    pharmaciesCount,

    hasUnknownPrice,
    hasKnownPrice,
    hasStockIssues,

    canCheckout,
    canModify,

    // Authentication and remote state

    isRemoteCart,
    isAuthenticated,
    isSynced,
    isSyncing,

    isLoading,

    isFetching: remoteQuery.isFetching,

    isMutating,
    isCheckingOut,
    isSynchronizing,
    isBusy,

    pendingOperations,

    hasPendingCheckout: checkoutPending,

    hasPendingIncrement: incrementPending,

    guestCartBlocked,

    isError,

    syncStatus,
    syncError,

    // Operations

    addListing,
    addProduct,

    getItemQuantity,
    changeQuantity,
    remove,
    clear,
    retry,
  };
}
