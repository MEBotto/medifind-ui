import {
  createSlice,
  createSelector,
  type PayloadAction,
} from "@reduxjs/toolkit";

import { clearSession, setSession } from "@/features/auth/authSlice";

export interface CartItem {
  listingId: string;
  productId: string;
  pharmacyId: string;

  name: string;
  pharmacyName: string;

  image?: string | null;
  presentation?: string | null;

  unitPriceCents: number;
  quantity: number;

  available?: boolean;
  stock?: number | null;
}

interface CartState {
  ownerId: string | null;
  items: CartItem[];
}

const initialState: CartState = {
  ownerId: null,
  items: [],
};

const MAX_QUANTITY = 999;
const MAX_ITEMS = 100;

const MAX_UNIT_PRICE = Math.floor(
  Number.MAX_SAFE_INTEGER / (MAX_ITEMS * MAX_QUANTITY),
);

const validQuantity = (quantity: number) =>
  Number.isSafeInteger(quantity) && quantity > 0 && quantity <= MAX_QUANTITY;

const validStock = (stock?: number | null) =>
  stock == null || (Number.isSafeInteger(stock) && stock >= 0);

const slice = createSlice({
  name: "cart",
  initialState,

  reducers: {
    addItem: (state, { payload }: PayloadAction<CartItem>) => {
      if (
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

      if (existing) {
        Object.assign(existing, payload, {
          quantity,
          stock,
        });

        return;
      }

      if (state.items.length < MAX_ITEMS) {
        state.items.push(payload);
      }
    },

    setQuantity: (
      state,
      {
        payload,
      }: PayloadAction<{
        listingId: string;
        quantity: number;
      }>,
    ) => {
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
          (item.stock != null && payload.quantity > item.stock))
      ) {
        return;
      }

      item.quantity = payload.quantity;
    },

    removeItem: (state, { payload }: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.listingId !== payload);
    },

    clearCart: (state) => {
      state.items = [];
    },
  },

  extraReducers: (builder) =>
    builder
      .addCase(clearSession, (state) => (state.ownerId ? initialState : state))
      .addCase(setSession, (state, { payload }) => {
        if (state.ownerId !== payload.user.id) {
          if (state.ownerId !== null) {
            state.items = [];
          }

          state.ownerId = payload.user.id;
        }
      }),
});

export const { addItem, setQuantity, removeItem, clearCart } = slice.actions;

export default slice.reducer;

// Selectors

export const selectCartItems = (state: { cart: CartState }) => state.cart.items;

export const selectCartQuantity = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0),
);

export const selectCartTotalCents = createSelector([selectCartItems], (items) =>
  items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0),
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

    return Array.from(groups, ([pharmacyId, items]) => ({
      pharmacyId,
      items,

      totalCents: items.reduce(
        (sum, item) => sum + item.unitPriceCents * item.quantity,
        0,
      ),
    }));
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
        (item.stock != null && item.quantity > item.stock),
    ),
);

export const selectCartCanCheckout = createSelector(
  [selectCartItems, selectCartHasStockIssues],
  (items, hasStockIssues) => items.length > 0 && !hasStockIssues,
);
