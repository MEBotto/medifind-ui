import { store } from "@/app/store";

export interface CartSessionSnapshot {
  userId: string;
  generation: number;
}

export function captureCartSession(userId: string): CartSessionSnapshot | null {
  const { auth } = store.getState();

  if (
    !auth.initialized ||
    auth.session?.user.id !== userId ||
    auth.session.user.role !== "CUSTOMER"
  ) {
    return null;
  }

  return {
    userId,

    generation: auth.generation,
  };
}

export function isCartSessionCurrent(snapshot: CartSessionSnapshot): boolean {
  const { auth } = store.getState();

  return (
    auth.initialized &&
    auth.session?.user.id === snapshot.userId &&
    auth.session.user.role === "CUSTOMER" &&
    auth.generation === snapshot.generation
  );
}

export function isSyncedCartSession(snapshot: CartSessionSnapshot): boolean {
  if (!isCartSessionCurrent(snapshot)) {
    return false;
  }

  const { cart } = store.getState();

  return cart.ownerId === snapshot.userId && cart.syncStatus === "synced";
}
