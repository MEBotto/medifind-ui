import { baseApi } from "@/services/baseApi";
import type { InventoryOwner } from "./inventoryApi";
export type MovementKind =
  | "OPENING"
  | "INITIAL"
  | "RESTOCK"
  | "RESERVATION"
  | "CANCELLATION"
  | "ADJUSTMENT"
  | "DAMAGED"
  | "EXPIRED"
  | "OTHER";
export type ManualReason = Extract<
  MovementKind,
  "RESTOCK" | "ADJUSTMENT" | "DAMAGED" | "EXPIRED" | "OTHER"
>;
export type StockOperation = "add" | "remove" | "adjust";
export interface StockMovement {
  id: string;
  listingId: string;
  productName: string;
  kind: MovementKind;
  beforeQuantity: number;
  afterQuantity: number;
  delta: number;
  actorKind: "STAFF" | "CUSTOMER" | "SYSTEM";
  actorName: string | null;
  orderId: string | null;
  notes: string | null;
  createdAt: string;
}
export interface MovementQuery extends InventoryOwner {
  page: number;
  limit: number;
  search?: string;
  kind?: MovementKind;
  direction?: "in" | "out";
  dateFrom?: string;
  dateTo?: string;
}
export interface MovementPage {
  movements: StockMovement[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  summary: { entries: number; exits: number; count: number };
}
export interface StockChange extends InventoryOwner {
  id: string;
  body: {
    operation: StockOperation;
    quantity: number;
    expectedQuantity: number;
    reason: ManualReason;
    notes?: string;
  };
}
export const stockApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Inventory", "Catalog", "CatalogFilters"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getStockMovements: builder.query<MovementPage, MovementQuery>({
        query: ({ userId, generation, ...params }) => ({
          url: "/pharmacy-inventory/movements",
          params,
          cache: "no-store",
          sessionOwner: { userId, generation, role: "PHARMACIST" },
        }),
        providesTags: ["Inventory"],
        keepUnusedDataFor: 0,
      }),
      changeStock: builder.mutation<
        { id: string; quantity: number },
        StockChange
      >({
        query: ({ id, body, userId, generation }) => ({
          url: `/pharmacy-inventory/${encodeURIComponent(id)}/stock`,
          method: "POST",
          body,
          sessionOwner: { userId, generation, role: "PHARMACIST" },
        }),
        invalidatesTags: ["Inventory", "Catalog", "CatalogFilters"],
      }),
    }),
  });
export const { useGetStockMovementsQuery, useChangeStockMutation } = stockApi;
