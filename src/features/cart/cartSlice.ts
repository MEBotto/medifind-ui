import {
  createSlice,
  createSelector,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { clearSession, setSession } from "@/features/auth/authSlice";

import type { GuestCartSnapshot } from "./guestCartPersistence";

// Types

export interface CartItem {
  listingId: string;
  productId: string;
  pharmacyId: string;

  name: string;
  pharmacyName: string;

  image?: string | null;
  presentation?: string | null;

  unitPriceCents: number;
  hasUnknownPrice?: boolean;

  quantity: number;

  available?: boolean;
  sufficientStock?: boolean;
  stock?: number | null;
}

export interface PendingCartMerge {
  userId: string;
  idempotencyKey: string;

  items: {
    listingId: string;
    quantity: number;
  }[];
}

export interface ParkedCart {
  batchId?: string | null;

  items: CartItem[];

  pendingMerge: PendingCartMerge | null;
}

export type CartSyncStatus = "idle" | "syncing" | "synced" | "error";

export interface CartState {
  batchId?: string | null;
  guestBatchId?: string | null;

  ownerId: string | null;

  items: CartItem[];
  guestItems: CartItem[];

  parkedCarts: Record<string, ParkedCart>;

  pendingMerge: PendingCartMerge | null;

  syncStatus: CartSyncStatus;
  syncError: string | null;
}

// Initial state

const initialState: CartState = {
  batchId: null,
  guestBatchId: null,

  ownerId: null,

  items: [],
  guestItems: [],

  parkedCarts: {},

  pendingMerge: null,

  syncStatus: "idle",
  syncError: null,
};

// Constants

const MAX_QUANTITY = 999;
const MAX_ITEMS = 100;

const MAX_UNIT_PRICE = Math.floor(
  Number.MAX_SAFE_INTEGER / (MAX_ITEMS * MAX_QUANTITY),
);

// Validation

const validQuantity = (quantity: number) =>
  Number.isSafeInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY;

const validStock = (stock?: number | null) =>
  stock == null || (Number.isSafeInteger(stock) && stock >= 0);

// State helpers

function resetSyncState(state: CartState): void {
  state.pendingMerge = null;
  state.syncStatus = "idle";
  state.syncError = null;
}

function parkCurrentCart(state: CartState): void {
  const ownerId = state.ownerId;

  if (!ownerId) {
    return;
  }

  if (state.items.length > 0 || state.pendingMerge) {
    state.parkedCarts[ownerId] = {
      items: state.items,

      batchId: state.batchId ?? null,

      pendingMerge: state.pendingMerge,
    };
  } else {
    delete state.parkedCarts[ownerId];
  }

  state.items = state.guestItems;
  state.batchId = state.guestBatchId ?? null;

  state.guestItems = [];
  state.guestBatchId = null;

  state.ownerId = null;

  resetSyncState(state);
}

function activateCustomerCart(state: CartState, userId: string): void {
  if (state.ownerId === userId) {
    return;
  }

  if (state.ownerId !== null) {
    parkCurrentCart(state);
  }

  // Preserve the guest cart until its transfer
  // is coordinated through shared persistence.

  state.guestItems = state.items;
  state.guestBatchId = state.batchId ?? null;

  const parkedCart = state.parkedCarts[userId];

  if (parkedCart) {
    state.items = parkedCart.items;

    state.batchId = parkedCart.batchId ?? null;

    state.pendingMerge = parkedCart.pendingMerge;

    delete state.parkedCarts[userId];
  } else {
    state.items = [];

    state.batchId = null;

    state.pendingMerge = null;
  }

  state.ownerId = userId;

  state.syncStatus = "idle";
  state.syncError = null;
}

// Slice

const slice = createSlice({
  name: "cart",

  initialState,

  reducers: {
    // Shared guest cart

    replaceGuestCart: (
      state,
      { payload }: PayloadAction<GuestCartSnapshot>,
    ) => {
      if (state.ownerId === null) {
        state.items = payload.items;
        state.batchId = payload.batchId;

        state.guestItems = [];
        state.guestBatchId = null;

        return;
      }

      state.guestItems = payload.items;
      state.guestBatchId = payload.batchId;
    },

    // Local cart

    addItem: {
      prepare(payload: CartItem) {
        return {
          payload,

          meta: {
            batchId: crypto.randomUUID(),
          },
        };
      },

      reducer: (
        state,
        { payload, meta }: PayloadAction<CartItem, string, { batchId: string }>,
      ) => {
        if (
          state.ownerId !== null ||
          !validQuantity(payload.quantity) ||
          !validStock(payload.stock) ||
          !Number.isSafeInteger(payload.unitPriceCents) ||
          payload.unitPriceCents < 0 ||
          payload.unitPriceCents > MAX_UNIT_PRICE ||
          !payload.listingId ||
          !payload.productId ||
          !payload.pharmacyId ||
          payload.available === false
        ) {
          return;
        }

        const existing = state.items.find(
          (item) => item.listingId === payload.listingId,
        );

        const quantity = (existing?.quantity ?? 0) + payload.quantity;

        const stock = payload.stock ?? existing?.stock;

        if (!validQuantity(quantity) || (stock != null && quantity > stock)) {
          return;
        }

        const normalizedItem: CartItem = {
          ...payload,

          quantity,
          stock,

          hasUnknownPrice: payload.hasUnknownPrice === true,

          unitPriceCents:
            payload.hasUnknownPrice === true ? 0 : payload.unitPriceCents,
        };

        if (existing) {
          state.batchId = meta.batchId;

          Object.assign(existing, normalizedItem);

          return;
        }

        if (state.items.length < MAX_ITEMS) {
          state.batchId = meta.batchId;

          state.items.push(normalizedItem);
        }
      },
    },

    setQuantity: {
      prepare(payload: { listingId: string; quantity: number }) {
        return {
          payload,

          meta: {
            batchId: crypto.randomUUID(),
          },
        };
      },

      reducer: (
        state,
        {
          payload,
          meta,
        }: PayloadAction<
          {
            listingId: string;
            quantity: number;
          },
          string,
          { batchId: string }
        >,
      ) => {
        if (state.ownerId !== null) {
          return;
        }

        const item = state.items.find(
          (item) => item.listingId === payload.listingId,
        );

        if (!item || !validQuantity(payload.quantity)) {
          return;
        }

        const isIncreasing = payload.quantity > item.quantity;

        if (
          isIncreasing &&
          (item.available === false ||
            item.sufficientStock === false ||
            (item.stock != null && payload.quantity > item.stock))
        ) {
          return;
        }

        if (item.quantity !== payload.quantity) {
          state.batchId = meta.batchId;

          item.quantity = payload.quantity;
        }
      },
    },

    removeItem: {
      prepare(payload: string) {
        return {
          payload,

          meta: {
            batchId: crypto.randomUUID(),
          },
        };
      },

      reducer: (
        state,
        { payload, meta }: PayloadAction<string, string, { batchId: string }>,
      ) => {
        if (state.ownerId !== null) {
          return;
        }

        const exists = state.items.some((item) => item.listingId === payload);

        if (!exists) {
          return;
        }

        state.items = state.items.filter((item) => item.listingId !== payload);

        state.batchId = state.items.length > 0 ? meta.batchId : null;
      },
    },

    clearCart: (state) => {
      if (state.ownerId !== null) {
        return;
      }

      state.items = [];
      state.batchId = null;
    },

    // Remote cart synchronization

    prepareCartMerge: (state, { payload }: PayloadAction<PendingCartMerge>) => {
      if (state.ownerId !== payload.userId || state.pendingMerge) {
        return;
      }

      state.pendingMerge = payload;
      state.syncError = null;
    },

    restoreCartMerge: (state, { payload }: PayloadAction<PendingCartMerge>) => {
      if (state.ownerId !== payload.userId) {
        return;
      }

      state.pendingMerge = payload;
      state.syncError = null;
    },

    startCartSync: (state, { payload }: PayloadAction<string>) => {
      if (state.ownerId !== payload) {
        return;
      }

      state.syncStatus = "syncing";
      state.syncError = null;
    },

    completeCartSync: (
      state,
      {
        payload,
      }: PayloadAction<{
        userId: string;
        idempotencyKey: string | null;
      }>,
    ) => {
      if (state.ownerId !== payload.userId) {
        return;
      }

      const currentKey = state.pendingMerge?.idempotencyKey ?? null;

      if (currentKey !== payload.idempotencyKey) {
        return;
      }

      state.items = [];
      state.batchId = null;

      state.pendingMerge = null;

      delete state.parkedCarts[payload.userId];

      state.syncStatus = "synced";
      state.syncError = null;
    },

    failCartSync: (
      state,
      {
        payload,
      }: PayloadAction<{
        userId: string;
        message: string;
      }>,
    ) => {
      if (state.ownerId !== payload.userId) {
        return;
      }

      state.syncStatus = "error";
      state.syncError = payload.message;
    },
  },

  // Authentication lifecycle

  extraReducers: (builder) =>
    builder
      .addCase(clearSession, (state) => {
        parkCurrentCart(state);
      })

      .addCase(setSession, (state, { payload }) => {
        if (payload.user.role !== "CUSTOMER") {
          parkCurrentCart(state);

          return;
        }

        activateCustomerCart(state, payload.user.id);
      }),
});

// Actions

export const {
  replaceGuestCart,

  addItem,
  setQuantity,
  removeItem,
  clearCart,

  prepareCartMerge,
  restoreCartMerge,
  startCartSync,
  completeCartSync,
  failCartSync,
} = slice.actions;

export default slice.reducer;

// Base selectors

export const selectCartItems = (state: { cart: CartState }) => state.cart.items;

export const selectCartOwnerId = (state: { cart: CartState }) =>
  state.cart.ownerId;

export const selectPendingCartMerge = (state: { cart: CartState }) =>
  state.cart.pendingMerge;

export const selectCartSyncStatus = (state: { cart: CartState }) =>
  state.cart.syncStatus;

export const selectCartSyncError = (state: { cart: CartState }) =>
  state.cart.syncError;

export const selectGuestCartItems = (state: { cart: CartState }) =>
  state.cart.ownerId === null ? state.cart.items : state.cart.guestItems;

export const selectGuestCartBatchId = (state: { cart: CartState }) =>
  (state.cart.ownerId === null
    ? state.cart.batchId
    : state.cart.guestBatchId) ?? null;

// Computed selectors

export const selectCartQuantity = createSelector(
  [selectCartItems],

  (items) => items.reduce((sum, item) => sum + item.quantity, 0),
);

export const selectCartTotalCents = createSelector(
  [selectCartItems],

  (items) =>
    items.reduce(
      (sum, item) =>
        sum + (item.hasUnknownPrice ? 0 : item.unitPriceCents * item.quantity),
      0,
    ),
);

export const selectCartByPharmacy = createSelector(
  [selectCartItems],

  (items) => {
    const groups = new Map<string, CartItem[]>();

    for (const item of items) {
      const group = groups.get(item.pharmacyId) ?? [];

      group.push(item);

      groups.set(item.pharmacyId, group);
    }

    return Array.from(
      groups,

      ([pharmacyId, items]) => ({
        pharmacyId,

        items,

        totalCents: items.reduce(
          (sum, item) =>
            sum +
            (item.hasUnknownPrice ? 0 : item.unitPriceCents * item.quantity),
          0,
        ),

        hasUnknownPrice: items.some((item) => item.hasUnknownPrice === true),

        hasKnownPrice: items.some((item) => item.hasUnknownPrice !== true),
      }),
    );
  },
);

export const selectCartProductsCount = createSelector(
  [selectCartItems],

  (items) => items.length,
);

export const selectCartPharmaciesCount = createSelector(
  [selectCartByPharmacy],

  (groups) => groups.length,
);

export const selectCartHasStockIssues = createSelector(
  [selectCartItems],

  (items) =>
    items.some(
      (item) =>
        item.available === false ||
        item.sufficientStock === false ||
        (item.stock != null && item.quantity > item.stock),
    ),
);

export const selectCartCanCheckout = createSelector(
  [selectCartItems, selectCartHasStockIssues],

  (items, hasStockIssues) => items.length > 0 && !hasStockIssues,
);
