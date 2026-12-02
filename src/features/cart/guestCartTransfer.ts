import { store } from "@/app/store";

import type { PendingCartMerge } from "./cartSlice";

import {
  readGuestCart,
  readGuestCartClaim,
  saveGuestCartClaimLocked,
  clearGuestCartBatchLocked,
  withGuestCartLock,
} from "./guestCartPersistence";

import {
  readPendingCartMerge,
  savePendingCartMerge,
} from "./cartMergePersistence";

function assertCurrentCustomer(userId: string, generation: number): void {
  const { auth, cart } = store.getState();

  if (
    !auth.initialized ||
    auth.generation !== generation ||
    auth.session?.user.id !== userId ||
    auth.session?.user.role !== "CUSTOMER" ||
    cart.ownerId !== userId
  ) {
    throw new Error("Customer session changed during cart transfer.");
  }
}

function persistPendingMerge(pending: PendingCartMerge): PendingCartMerge {
  savePendingCartMerge(pending);

  const persisted = readPendingCartMerge(pending.userId);

  if (
    !persisted ||
    persisted.idempotencyKey !== pending.idempotencyKey ||
    JSON.stringify(persisted.items) !== JSON.stringify(pending.items)
  ) {
    throw new Error("Could not persist guest cart transfer.");
  }

  return persisted;
}

/**
 * Claims the current guest cart for a customer.
 *
 * The pending merge is persisted before removing
 * the guest cart from shared storage.
 *
 * Must be called inside the customer's cart
 * synchronization operation.
 */
export async function claimGuestCart(
  userId: string,
  generation: number,
): Promise<PendingCartMerge | null> {
  return withGuestCartLock(() => {
    assertCurrentCustomer(userId, generation);

    const existing = readPendingCartMerge(userId);

    const snapshot = readGuestCart();

    // Recover a previously persisted merge.

    if (existing) {
      if (snapshot.batchId === existing.idempotencyKey) {
        const claim = readGuestCartClaim(snapshot.batchId);

        if (claim && claim.userId !== userId.toLowerCase()) {
          throw new Error("Guest cart belongs to another customer.");
        }

        const items = snapshot.items
          .map((item) => ({
            listingId: item.listingId,
            quantity: item.quantity,
          }))
          .sort((a, b) => a.listingId.localeCompare(b.listingId));

        if (JSON.stringify(items) !== JSON.stringify(existing.items)) {
          throw new Error("Guest cart does not match pending merge.");
        }

        saveGuestCartClaimLocked({
          userId,
          batchId: snapshot.batchId,
        });

        clearGuestCartBatchLocked(snapshot.batchId, userId);
      }

      return existing;
    }

    // Nothing to transfer.

    if (!snapshot.batchId || snapshot.items.length === 0) {
      return null;
    }

    const batchId = snapshot.batchId;

    const claim = readGuestCartClaim(batchId);

    // A different customer already owns this batch.

    if (claim && claim.userId !== userId.toLowerCase()) {
      throw new Error("Guest cart was claimed by another customer.");
    }

    const pending: PendingCartMerge = {
      userId,

      idempotencyKey: batchId,

      items: snapshot.items
        .map((item) => ({
          listingId: item.listingId,
          quantity: item.quantity,
        }))
        .sort((a, b) => a.listingId.localeCompare(b.listingId)),
    };

    // Claim the batch before allowing any transfer.

    saveGuestCartClaimLocked({
      userId,
      batchId,
    });

    // Persist the operation before clearing the cart.

    const persisted = persistPendingMerge(pending);

    // The merge journal now owns the batch.

    clearGuestCartBatchLocked(batchId, userId);

    return persisted;
  });
}

/**
 * Completes local guest cart cleanup.
 *
 * Safe to call repeatedly. Never clears a newer batch.
 */
export async function completeGuestCartTransfer(
  userId: string,
  batchId: string,
): Promise<boolean> {
  return withGuestCartLock(() => {
    const claim = readGuestCartClaim(batchId);

    if (!claim || claim.userId !== userId.toLowerCase()) {
      return false;
    }

    return clearGuestCartBatchLocked(batchId, userId);
  });
}

export function isGuestCartClaimed(batchId: string): boolean {
  return readGuestCartClaim(batchId) !== null;
}
