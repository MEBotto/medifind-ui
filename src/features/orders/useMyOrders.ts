import { useEffect, useState } from "react";

import { useGetMyOrdersQuery } from "./ordersApi";

import type { OrderStatusFilter, OrderSort } from "./filterOrders";

import type { OrderOwner, OrderListInput } from "./orderTypes";

import {
  DEFAULT_ORDER_PAGE_SIZE,
  normalizeOrderSearch,
  type OrderPageSize,
} from "./orderPagination";

export { filterOrders } from "./filterOrders";

export type { OrderStatusFilter, OrderSort } from "./filterOrders";

export function useMyOrders(owner: OrderOwner) {
  // Pagination

  const [requestedPage, setRequestedPage] = useState(1);

  const [limit, setLimit] = useState<OrderPageSize>(DEFAULT_ORDER_PAGE_SIZE);

  // Filters

  const [search, setSearchValue] = useState("");

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatusValue] = useState<OrderStatusFilter>("all");

  const [sort, setSortValue] = useState<OrderSort>("newest");

  // Selected order

  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Debounced search

  const normalizedSearch = normalizeOrderSearch(search);

  const isDebouncing = normalizedSearch !== debouncedSearch;

  useEffect(() => {
    if (!isDebouncing) return;

    const timeout = window.setTimeout(() => {
      setDebouncedSearch(normalizedSearch);
    }, 300);

    return () => window.clearTimeout(timeout);
  }, [normalizedSearch, isDebouncing]);

  // Request parameters

  const queryArgs: OrderListInput = {
    userId: owner.userId,
    generation: owner.generation,

    page: requestedPage,
    limit,

    search: debouncedSearch || undefined,

    state: status === "all" ? undefined : status,

    sort,
  };

  // Remote orders

  const list = useGetMyOrdersQuery(queryArgs, {
    skip: isDebouncing,

    refetchOnMountOrArgChange: false,
    refetchOnFocus: false,
  });

  // Only use data belonging to the current filters.

  const data = isDebouncing ? undefined : list.currentData;

  const isFetching =
    isDebouncing || list.isLoading || list.isFetching || list.isUninitialized;

  const isError = !isDebouncing && list.isError;

  // Server pagination

  const page = data?.page ?? requestedPage;

  const total = data?.total;

  const totalPages = data?.totalPages;

  // Search

  function setSearch(value: string) {
    const nextSearch = normalizeOrderSearch(value);

    setSearchValue(value);

    if (nextSearch !== normalizedSearch) {
      setRequestedPage(1);
    }

    if (!nextSearch) {
      setDebouncedSearch("");
    }
  }

  // Status

  function setStatus(value: OrderStatusFilter) {
    if (value === status) return;

    setStatusValue(value);

    setRequestedPage(1);
  }

  // Sort

  function setSort(value: OrderSort) {
    if (value === sort) return;

    setSortValue(value);

    setRequestedPage(1);
  }

  // Page size

  function setPageSize(value: OrderPageSize) {
    if (value === limit) return;

    setLimit(value);

    setRequestedPage(1);
  }

  // Page navigation

  function setPage(value: number) {
    if (
      isFetching ||
      totalPages === undefined ||
      value < 1 ||
      value > totalPages ||
      value === page
    ) {
      return;
    }

    setRequestedPage(value);
  }

  // Reset filters

  function resetFilters() {
    setSearchValue("");

    setDebouncedSearch("");

    setStatusValue("all");

    setSortValue("newest");

    setRequestedPage(1);
  }

  return {
    // Pagination

    page,
    setPage,

    total,
    totalPages,

    limit,
    setPageSize,

    // Filters

    search,
    setSearch,

    status,
    setStatus,

    sort,
    setSort,

    resetFilters,

    // Server data

    data,

    orders: data?.orders ?? [],

    historyTotal: data?.historyTotal,

    stateCounts: data?.stateCounts,

    // Request state

    isFetching,
    isError,
    isDebouncing,

    // Order detail

    selectedId,

    openDetail: setSelectedId,

    closeDetail: () => setSelectedId(null),

    // RTK Query

    list,
  };
}
