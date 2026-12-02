import { useEffect, useState, type PropsWithChildren } from "react";

import { toast } from "sonner";

import { useAppSelector } from "@/app/hooks";
import { store } from "@/app/store";

import { cartApi } from "./cartApi";

import { CART_REMOTE_CHANGED } from "./cartOperationManager";

import { selectCartOwnerId, selectCartSyncStatus } from "./cartSlice";

import { requestCartSynchronization } from "./cartSync";

import { hasPendingIncrement } from "./cartIncrementPersistence";

import { readPendingCheckout } from "./checkoutPersistence";

import {
  bootstrapGuestCart,
  subscribeGuestCartUpdates,
} from "./guestCartService";

// Types

type GuestCartStatus = "idle" | "loading" | "ready" | "error";

// Provider

export function CartSyncProvider({ children }: PropsWithChildren) {
  // Authentication

  const initialized = useAppSelector((state) => state.auth.initialized);

  const userId = useAppSelector((state) => state.auth.session?.user.id);

  const role = useAppSelector((state) => state.auth.session?.user.role);

  const generation = useAppSelector((state) => state.auth.generation);

  // Cart state

  const ownerId = useAppSelector(selectCartOwnerId);

  const syncStatus = useAppSelector(selectCartSyncStatus);

  const [guestCartStatus, setGuestCartStatus] =
    useState<GuestCartStatus>("idle");

  const canSynchronize =
    initialized &&
    guestCartStatus === "ready" &&
    Boolean(userId) &&
    role === "CUSTOMER" &&
    ownerId === userId;

  // Initialize shared guest cart

  useEffect(() => {
    if (!initialized) {
      return;
    }

    let active = true;

    function handleError(error: unknown) {
      if (!active) {
        return;
      }

      console.error("Guest cart synchronization failed:", error);

      setGuestCartStatus("error");

      toast.error("No pudimos recuperar el carrito local", {
        description: "Tus operaciones pendientes se conservarán.",
      });
    }

    async function initialize() {
      if (!active) {
        return;
      }

      setGuestCartStatus("loading");

      try {
        await bootstrapGuestCart();

        if (!active) {
          return;
        }

        setGuestCartStatus("ready");
      } catch (error) {
        handleError(error);
      }
    }

    // Subscribe before initialization to avoid
    // missing changes from another browser tab.

    const unsubscribe = subscribeGuestCartUpdates(handleError);

    function handleOnline() {
      void initialize();
    }

    window.addEventListener("online", handleOnline);

    void initialize();

    return () => {
      active = false;

      unsubscribe();

      window.removeEventListener("online", handleOnline);
    };
  }, [initialized]);

  // Initial customer cart synchronization

  useEffect(() => {
    if (!canSynchronize || !userId || syncStatus !== "idle") {
      return;
    }

    void requestCartSynchronization(userId);
  }, [canSynchronize, userId, generation, syncStatus]);

  // Recover pending operations

  useEffect(() => {
    if (!canSynchronize || !userId) {
      return;
    }

    const currentUserId = userId;

    function isCurrentCustomer(): boolean {
      const { auth, cart } = store.getState();

      return (
        auth.initialized &&
        auth.generation === generation &&
        auth.session?.user.id === currentUserId &&
        auth.session?.user.role === "CUSTOMER" &&
        cart.ownerId === currentUserId
      );
    }

    function recoverPendingOperations() {
      if (!isCurrentCustomer()) {
        return;
      }

      try {
        const { cart } = store.getState();

        // Checkout must be recovered explicitly
        // before modifying the remote cart.

        if (readPendingCheckout(currentUserId)) {
          return;
        }

        if (
          cart.syncStatus === "idle" ||
          cart.syncStatus === "error" ||
          hasPendingIncrement(currentUserId)
        ) {
          void requestCartSynchronization(currentUserId);
        }
      } catch (error) {
        console.error("Cart recovery failed:", error);

        toast.error("No pudimos recuperar las operaciones pendientes");
      }
    }

    function handleCheckoutChanged() {
      recoverPendingOperations();
    }

    function handleStorage(event: StorageEvent) {
      if (event.storageArea !== localStorage) {
        return;
      }

      const checkoutKey = `medifind:checkout:pending:${currentUserId}`;

      if (event.key === checkoutKey) {
        recoverPendingOperations();
      }
    }

    window.addEventListener("online", recoverPendingOperations);

    window.addEventListener("medifind:checkout:changed", handleCheckoutChanged);

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("online", recoverPendingOperations);

      window.removeEventListener(
        "medifind:checkout:changed",
        handleCheckoutChanged,
      );

      window.removeEventListener("storage", handleStorage);
    };
  }, [canSynchronize, userId, generation]);

  // Synchronize remote cart changes across tabs

  useEffect(() => {
    if (!canSynchronize || !userId) {
      return;
    }

    const currentUserId = userId;

    function handleStorage(event: StorageEvent) {
      if (
        event.storageArea !== localStorage ||
        event.key !== `${CART_REMOTE_CHANGED}${currentUserId}`
      ) {
        return;
      }

      const { auth, cart } = store.getState();

      if (
        auth.generation !== generation ||
        auth.session?.user.id !== currentUserId ||
        auth.session?.user.role !== "CUSTOMER" ||
        cart.ownerId !== currentUserId ||
        cart.syncStatus !== "synced"
      ) {
        return;
      }

      // The backend remains the source of truth.
      // Never copy remote cart items from another
      // browser tab into Redux.

      store.dispatch(
        cartApi.util.invalidateTags([
          {
            type: "Cart",

            id: currentUserId,
          },
        ]),
      );
    }

    window.addEventListener("storage", handleStorage);

    return () => {
      window.removeEventListener("storage", handleStorage);
    };
  }, [canSynchronize, userId, generation]);

  return <>{children}</>;
}
