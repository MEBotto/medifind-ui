import { useEffect, useState } from "react";

import { useGetPharmacyOrdersQuery } from "../pharmacyOrdersApi";

import type {
  PharmacyOrderOwner,
  PharmacyOrderListInput,
} from "../types/pharmacyOrder.types";

import type {
  OrderStatusFilter,
  OrderSort,
} from "@/features/orders/filterOrders";

import {
  DEFAULT_ORDER_PAGE_SIZE,
  normalizeOrderSearch,
  type OrderPageSize,
} from "@/features/orders/orderPagination";

import type { PharmacyOrderDateFilter } from "../types/pharmacyOrder.types";

export function usePharmacyOrders(owner: PharmacyOrderOwner) {
  // Pagination

  const [requestedPage, setRequestedPage] = useState(1);

  const [limit, setLimit] = useState<OrderPageSize>(DEFAULT_ORDER_PAGE_SIZE);

  // Filters

  const [search, setSearchValue] = useState("");

  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatusValue] = useState<OrderStatusFilter>("all");

  const [sort, setSortValue] = useState<OrderSort>("newest");

  const [dateFilter, setDateFilterValue] = useState<PharmacyOrderDateFilter>({
    period: "all",
  });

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

  const queryArgs: PharmacyOrderListInput = {
    userId: owner.userId,
    generation: owner.generation,
    pharmacyId: owner.pharmacyId,

    page: requestedPage,
    limit,

    dateFrom: dateFilter.dateFrom,

    dateTo: dateFilter.dateTo,

    search: debouncedSearch || undefined,

    state: status === "all" ? undefined : status,

    sort,
  };

  const list = useGetPharmacyOrdersQuery(queryArgs, {
    skip: isDebouncing,

    refetchOnFocus: false,
    refetchOnMountOrArgChange: false,
  });

  // Current request data

  const data = isDebouncing ? undefined : list.currentData;

  const isFetching =
    isDebouncing || list.isLoading || list.isFetching || list.isUninitialized;

  const isError = !isDebouncing && list.isError;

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

    setDateFilterValue({
      period: "all",
    });

    setRequestedPage(1);
  }

  function setDateFilter(value: PharmacyOrderDateFilter) {
    setDateFilterValue(value);

    setRequestedPage(1);
  }

  return {
    page,
    setPage,

    limit,
    setPageSize,

    total,
    totalPages,

    search,
    setSearch,

    status,
    setStatus,

    dateFilter,
    setDateFilter,

    sort,
    setSort,

    resetFilters,

    data,

    orders: data?.orders ?? [],

    historyTotal: data?.historyTotal,

    stateCounts: data?.stateCounts,

    isFetching,
    isError,
    isDebouncing,

    selectedId,

    openDetail: setSelectedId,

    closeDetail: () => setSelectedId(null),

    list,
  };
}
