import { useCallback, useSyncExternalStore } from "react";

import { useAppSelector } from "@/app/hooks";

import {
  subscribeCartOperations,
  getCartOperationState,
  getEmptyCartOperationState,
} from "./cartOperationManager";

export function useCartOperations() {
  const userId = useAppSelector((state) => state.auth.session?.user.id);

  const getSnapshot = useCallback(
    () => getCartOperationState(userId),
    [userId],
  );

  const state = useSyncExternalStore(
    subscribeCartOperations,
    getSnapshot,
    getEmptyCartOperationState,
  );

  return {
    pendingMutations: state.mutation,

    pendingSynchronizations: state.synchronization,

    pendingCheckouts: state.checkout,

    pendingOperations: state.total,

    isMutating: state.mutation > 0,

    isSynchronizing: state.synchronization > 0,

    isCheckingOut: state.checkout > 0,

    isBusy: state.total > 0,
  };
}
