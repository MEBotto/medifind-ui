export const ORDER_PAGE_SIZES = [3, 6, 9, 12] as const;
export const DEFAULT_ORDER_PAGE_SIZE = 6;

export function normalizeOrderSearch(value: string) {
  return value.trim().slice(0, 120);
}

export function getOrderPageRange(
  page: number,
  pageSize: number,
  total: number,
) {
  if (total <= 0) return null;
  const safePage = Math.min(Math.max(1, page), Math.ceil(total / pageSize));
  return {
    first: (safePage - 1) * pageSize + 1,
    last: Math.min(safePage * pageSize, total),
  };
}
export type OrderPageSize = (typeof ORDER_PAGE_SIZES)[number];
export type OrderPaginationItem = number | "start" | "end";

export function getOrderPaginationItems(
  currentPage: number,
  totalPages: number,
): OrderPaginationItem[] {
  if (totalPages <= 7)
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  if (currentPage <= 4) return [1, 2, 3, 4, 5, "end", totalPages];
  if (currentPage >= totalPages - 3)
    return [
      1,
      "start",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  return [
    1,
    "start",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "end",
    totalPages,
  ];
}
