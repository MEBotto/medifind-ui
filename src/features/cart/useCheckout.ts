import { hasPendingIncrement } from "./cartIncrementPersistence";
import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { toast } from "sonner";

import { useAppSelector } from "@/app/hooks";
import { store } from "@/app/store";

import { useCart } from "./useCart";
import { cartApi } from "./cartApi";

import {
  runCartOperation,
  getCartOperationState,
} from "./cartOperationManager";

import {
  captureCartSession,
  isCartSessionCurrent,
  isSyncedCartSession,
  type CartSessionSnapshot,
} from "./cartSession";

import {
  createPendingCheckout,
  readPendingCheckout,
  clearPendingCheckout,
  normalizeCheckoutGroups,
} from "./checkoutPersistence";

import { getCheckoutFailure } from "./checkoutErrors";

import { useCheckoutMutation } from "@/features/orders/ordersApi";

import type {
  CheckoutRequest,
  CheckoutOrder,
  CheckoutPendingOperation,
} from "@/features/orders/orderTypes";

const CHECKOUT_CHANGED_EVENT = "medifind:checkout:changed";

// Pending checkout subscription

function subscribePendingCheckout(listener: () => void): () => void {
  window.addEventListener("storage", listener);

  window.addEventListener(CHECKOUT_CHANGED_EVENT, listener);

  return () => {
    window.removeEventListener("storage", listener);

    window.removeEventListener(CHECKOUT_CHANGED_EVENT, listener);
  };
}

function getServerSnapshot(): string {
  return "";
}

function usePendingCheckout(userId?: string) {
  const getSnapshot = useCallback((): string => {
    if (!userId) {
      return "";
    }

    try {
      const operation = readPendingCheckout(userId);

      return operation ? JSON.stringify(operation) : "";
    } catch {
      return "STORAGE_ERROR";
    }
  }, [userId]);

  const snapshot = useSyncExternalStore(
    subscribePendingCheckout,
    getSnapshot,
    getServerSnapshot,
  );

  return useMemo<{
    operation: CheckoutPendingOperation | null;
    error: string | null;
  }>(() => {
    if (snapshot === "STORAGE_ERROR") {
      return {
        operation: null,

        error: "No pudimos recuperar una reserva pendiente de este navegador.",
      };
    }

    if (!snapshot) {
      return {
        operation: null,
        error: null,
      };
    }

    return {
      operation: JSON.parse(snapshot) as CheckoutPendingOperation,

      error: null,
    };
  }, [snapshot]);
}

// Remote cart helpers

async function fetchRemoteCart(snapshot: CartSessionSnapshot) {
  const request = store.dispatch(
    cartApi.endpoints.getCart.initiate(
      { userId: snapshot.userId, generation: snapshot.generation },

      {
        subscribe: false,
        forceRefetch: true,
      },
    ),
  );

  return request.unwrap();
}

async function getLatestCheckoutRequests(
  snapshot: CartSessionSnapshot,
): Promise<CheckoutRequest[]> {
  const cart = await fetchRemoteCart(snapshot);

  if (cart.items.length === 0) {
    throw new Error("El carrito está vacío.");
  }

  const hasStockIssues = cart.items.some(
    (item) => !item.available || !item.sufficientStock,
  );

  if (hasStockIssues) {
    throw new Error(
      "Algunos medicamentos ya no están disponibles en las cantidades solicitadas.",
    );
  }

  const groups = new Map<string, CheckoutRequest["items"]>();

  for (const item of cart.items) {
    const group = groups.get(item.pharmacyId) ?? [];

    group.push({
      listingId: item.listingId,
      quantity: item.quantity,
    });

    groups.set(item.pharmacyId, group);
  }

  return normalizeCheckoutGroups(
    Array.from(
      groups,

      ([pharmacyId, items]) => ({
        pharmacyId,
        items,
      }),
    ),
  );
}

function areSameRequests(
  first: CheckoutRequest[],
  second: CheckoutRequest[],
): boolean {
  return (
    JSON.stringify(normalizeCheckoutGroups(first)) ===
    JSON.stringify(normalizeCheckoutGroups(second))
  );
}

export function useCheckout() {
  const {
    items,
    groups,
    quantity,
    totalCents,

    hasUnknownPrice,
    hasKnownPrice,
    hasStockIssues,

    canCheckout,

    isSynced,
    isLoading,
    isSyncing,
    isMutating,
    isCheckingOut,
    isSynchronizing,
    isBusy,
    isError,

    retry,
  } = useCart();

  // Authentication

  const initialized = useAppSelector((state) => state.auth.initialized);

  const session = useAppSelector((state) => state.auth.session);

  const userId = session?.user.id;
  const generation = useAppSelector((state) => state.auth.generation);

  const isAuthenticated = Boolean(session);

  const isCustomer = session?.user.role === "CUSTOMER";

  // Checkout state

  const [checkout, { isLoading: isSubmitting }] = useCheckoutMutation();

  const submittingRef = useRef(false);

  const [isProcessing, setIsProcessing] = useState(false);

  const [failure, setFailure] = useState<{
    userId: string;
    generation: number;
    message: string;
    code: string | null;
  } | null>(null);

  const pendingState = usePendingCheckout(isCustomer ? userId : undefined);

  const pendingCheckout = pendingState.operation;

  // Checkout requests

  const requests = useMemo<CheckoutRequest[]>(
    () =>
      normalizeCheckoutGroups(
        groups.map(({ pharmacyId, items }) => ({
          pharmacyId,

          items: items.map(({ listingId, quantity }) => ({
            listingId,
            quantity,
          })),
        })),
      ),

    [groups],
  );

  const empty = items.length === 0;

  const busy = isSubmitting || isProcessing || isBusy;

  // Permissions

  const canSubmit =
    initialized &&
    isAuthenticated &&
    isCustomer &&
    Boolean(userId) &&
    isSynced &&
    !pendingState.error &&
    !pendingCheckout &&
    !busy &&
    !isLoading &&
    !isSyncing &&
    !isError &&
    canCheckout &&
    !empty &&
    !hasStockIssues &&
    requests.length > 0;

  const canRetryCheckout =
    initialized &&
    isAuthenticated &&
    isCustomer &&
    Boolean(userId) &&
    Boolean(pendingCheckout) &&
    !pendingState.error &&
    !busy;

  // Submit checkout

  const submit = async (): Promise<CheckoutOrder[] | null> => {
    if (!userId || submittingRef.current || (!canSubmit && !canRetryCheckout)) {
      return null;
    }

    const snapshot = captureCartSession(userId);

    if (
      !snapshot ||
      snapshot.generation !== generation ||
      !isCartSessionCurrent(snapshot)
    ) {
      return null;
    }

    const operationState = getCartOperationState(userId);

    if (
      operationState.checkout > 0 ||
      operationState.mutation > 0 ||
      operationState.synchronization > 0
    ) {
      return null;
    }

    submittingRef.current = true;

    setIsProcessing(true);
    setFailure(null);

    const isCurrent = () => isCartSessionCurrent(snapshot);

    const reportFailure = (
      message: string,

      code: string | null = null,
    ) => {
      if (!isCurrent()) {
        return;
      }

      setFailure({
        userId,
        generation: snapshot.generation,
        message,
        code,
      });

      toast.error(
        "No se pudo confirmar la reserva",

        {
          description: message,
        },
      );
    };

    try {
      return await runCartOperation(
        userId,

        "checkout",

        async () => {
          if (!isCurrent()) {
            return null;
          }

          let operation: CheckoutPendingOperation | null = null;

          // Recover the persisted operation
          // after acquiring the shared lock.

          try {
            operation = readPendingCheckout(userId);
          } catch {
            reportFailure(
              "No pudimos recuperar la reserva pendiente. Verificá el almacenamiento del navegador.",
            );

            return null;
          }

          // Do not replace an operation
          // changed by another browser tab.

          if (
            pendingCheckout &&
            (!operation ||
              operation.idempotencyKey !== pendingCheckout.idempotencyKey)
          ) {
            reportFailure(
              "La reserva pendiente cambió en otra pestaña. Revisá el estado de tus pedidos.",
            );

            return null;
          }

          if (!pendingCheckout && operation) {
            reportFailure(
              "Existe una nueva reserva pendiente. Revisala antes de continuar.",
            );

            return null;
          }

          // Prepare a new checkout.

          if (!operation) {
            if (hasPendingIncrement(userId)) {
              reportFailure(
                "Recuperá el incremento pendiente desde el carrito antes de reservar.",
              );
              return null;
            }
            if (!isSyncedCartSession(snapshot)) {
              reportFailure("El carrito todavía no está sincronizado.");

              return null;
            }

            let latestRequests: CheckoutRequest[];

            try {
              latestRequests = await getLatestCheckoutRequests(snapshot);
            } catch (error) {
              reportFailure(
                error instanceof Error
                  ? error.message
                  : "No pudimos verificar el estado actual del carrito.",
              );

              return null;
            }

            if (!isCurrent() || !isSyncedCartSession(snapshot)) {
              return null;
            }

            if (!areSameRequests(requests, latestRequests)) {
              reportFailure(
                "El carrito cambió desde que abriste esta pantalla. Revisá los productos y volvé a confirmar.",
              );

              return null;
            }

            // Persist the request before
            // sending it to the server.

            try {
              operation = createPendingCheckout(userId, latestRequests);
            } catch {
              reportFailure(
                "No pudimos guardar la reserva de forma segura. Verificá el almacenamiento del navegador.",
              );

              return null;
            }
          }

          if (!isCurrent()) {
            return null;
          }

          // Execute the persisted request.

          let orders: CheckoutOrder[];

          try {
            orders = await checkout({
              userId,
              generation: snapshot.generation,

              groups: operation.groups,
              mode: operation.mode,

              idempotencyKey: operation.idempotencyKey,
            }).unwrap();
          } catch (error) {
            const checkoutFailure = getCheckoutFailure(error);
            let message = checkoutFailure.message;

            if (checkoutFailure.definitive && isCurrent()) {
              try {
                clearPendingCheckout(userId, operation.idempotencyKey);
              } catch {
                message +=
                  " No pudimos eliminar el registro local de la reserva.";
              }
            } else {
              message +=
                " La reserva pendiente se conservó para evitar duplicaciones.";
            }

            // Refresh stock and cart data
            // after a rejected operation.

            if (isCurrent()) {
              try {
                await fetchRemoteCart(snapshot);
              } catch {
                // Preserve the original
                // checkout error.
              }
            }

            reportFailure(
              message,

              checkoutFailure.code,
            );

            return null;
          }

          // Checkout confirmed.

          try {
            clearPendingCheckout(
              userId,

              operation.idempotencyKey,
            );
          } catch {
            if (isCurrent()) {
              toast.warning(
                "Reserva confirmada",

                {
                  description:
                    "No pudimos eliminar el registro local de la operación. Un reintento utilizará la misma clave.",
                },
              );
            }
          }

          if (!isCurrent()) {
            return null;
          }

          // The backend already consumed
          // the purchased quantities.

          try {
            await fetchRemoteCart(snapshot);
          } catch {
            if (isCurrent()) {
              toast.warning(
                "Reserva confirmada",

                {
                  description:
                    "No pudimos actualizar el carrito. Podés actualizarlo más tarde.",
                },
              );
            }
          }

          if (!isCurrent()) {
            return null;
          }

          toast.success(
            orders.length === 1 ? "Reserva confirmada" : "Reservas confirmadas",

            {
              description:
                orders.length === 1
                  ? "Tu pedido fue enviado a la farmacia."
                  : `Se generaron ${orders.length} pedidos.`,
            },
          );

          return orders;
        },
      );
    } catch {
      reportFailure(
        "No pudimos completar la operación. Si existe una reserva pendiente, reintentá utilizando la misma operación.",
      );

      return null;
    } finally {
      submittingRef.current = false;

      setIsProcessing(false);
    }
  };

  const currentFailure =
    failure && failure.userId === userId && failure.generation === generation
      ? failure
      : null;

  const checkoutError = currentFailure?.message ?? pendingState.error;

  const checkoutErrorCode = currentFailure?.code ?? null;

  return {
    // Cart data

    items,
    groups,
    requests,

    empty,
    quantity,

    pharmacyCount: groups.length,

    estimatedTotalCents: totalCents,

    hasUnknownPrice,
    hasKnownPrice,
    hasStockIssues,

    // Authentication

    initialized,
    isAuthenticated,
    isCustomer,

    // Operation state

    isLoading,
    isSyncing,
    isMutating,
    isCheckingOut,
    isSynchronizing,
    isBusy,
    isError,

    isSubmitting: isSubmitting || isProcessing || isCheckingOut,

    checkoutError,
    checkoutErrorCode,

    // Pending checkout

    pendingCheckout,

    hasPendingCheckout: pendingCheckout !== null,

    pendingCheckoutError: pendingState.error,

    // Permissions

    canSubmit,
    canRetryCheckout,

    // Operations

    submit,
    retry,
  };
}
