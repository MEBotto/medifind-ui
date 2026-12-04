import { useRef, useState } from "react";

import { AlertCircle, PackageSearch, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { OrdersSearchBar } from "@/features/orders/components/OrdersSearchBar";

import { OrdersFilters } from "@/features/orders/components/OrdersFilters";

import { OrdersMobileFilters } from "@/features/orders/components/OrdersMobileFilters";

import { OrdersResultsToolbar } from "@/features/orders/components/OrdersResultsToolbar";

import { OrdersPagination } from "@/features/orders/components/OrdersPagination";

import type { OrderPageSize } from "@/features/orders/orderPagination";

import { usePharmacyOrders } from "../hooks/usePharmacyOrders";

import type {
  PharmacyOrderOwner,
  PharmacyOrderQuickAction,
} from "../types/pharmacyOrder.types";

import { PharmacyOrdersTable } from "./PharmacyOrdersTable";

import { PharmacyOrderDetailDialog } from "./PharmacyOrderDetailDialog";

import { useGetPharmacyOrdersQuery } from "../pharmacyOrdersApi";

import { PharmacyOrdersSummary } from "./PharmacyOrdersSummary";

import { PharmacyOrderDateFilters } from "./PharmacyOrderDateFilters";

import { getDateFilterLabel } from "../utils/pharmacyOrderDates";

interface Props {
  owner: PharmacyOrderOwner;
}

export function PharmacyOrdersContent({ owner }: Props) {
  const vm = usePharmacyOrders(owner);

  const summary = useGetPharmacyOrdersQuery({
    ...owner,
    page: 1,
    limit: 1,
    sort: "newest",
  });

  const [filtersOpen, setFiltersOpen] = useState(false);

  const resultsRef = useRef<HTMLElement>(null);

  const filtersDialogRef = useRef<HTMLDialogElement>(null);

  const dateFilterLabel = getDateFilterLabel(vm.dateFilter);

  const hasDateFilter = Boolean(vm.dateFilter.dateFrom || vm.dateFilter.dateTo);

  const filterCount = Number(vm.status !== "all") + Number(hasDateFilter);

  const hasFilters = Boolean(
    vm.search.trim() || vm.status !== "all" || vm.dateFilter.period !== "all",
  );

  const loading = !vm.isError && !vm.data;

  const filtersProps = {
    status: vm.status,
    stateCounts: vm.stateCounts,
    onStatus: vm.setStatus,
  };

  const [quickAction, setQuickAction] =
    useState<PharmacyOrderQuickAction | null>(null);

  function openOrder(id: string, action?: PharmacyOrderQuickAction) {
    setQuickAction(action ?? null);

    vm.openDetail(id);
  }

  function closeOrder() {
    setQuickAction(null);

    vm.closeDetail();
  }

  function openFilters() {
    const dialog = filtersDialogRef.current;

    if (!dialog || dialog.open) return;

    dialog.showModal();

    setFiltersOpen(true);
  }

  function scrollToResults() {
    resultsRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",

      block: "start",
    });
  }

  function changePage(page: number) {
    if (page === vm.page) return;

    vm.setPage(page);

    scrollToResults();
  }

  function changePageSize(size: OrderPageSize) {
    if (size === vm.limit) return;

    vm.setPageSize(size);

    scrollToResults();
  }

  async function refreshOrders() {
    const requests: Promise<unknown>[] = [];

    if (!vm.list.isUninitialized && !vm.isDebouncing) {
      requests.push(vm.list.refetch().unwrap());
    }

    if (!summary.isUninitialized) {
      requests.push(summary.refetch().unwrap());
    }

    await Promise.allSettled(requests);
  }

  return (
    <>
      {/* Global order summary */}

      <PharmacyOrdersSummary
        stateCounts={summary.currentData?.stateCounts}
        status={vm.status}
        isFetching={summary.isFetching}
        isError={summary.isError}
        onStatus={(status) => {
          vm.setSearch("");

          vm.setDateFilter({
            period: "all",
          });

          vm.setStatus(status);
        }}
      />

      {/* Search */}

      <OrdersSearchBar
        search={vm.search}
        isDebouncing={vm.isDebouncing}
        onSearch={vm.setSearch}
        filtersOpen={filtersOpen}
        hasStatus={vm.status !== "all"}
        onToggleFilters={openFilters}
        placeholder="Buscar por número de pedido o cliente..."
        filterCount={filterCount}
      />

      {/* Desktop layout */}

      <div
        className="
          grid min-w-0 items-start gap-5

          lg:grid-cols-[230px_minmax(0,1fr)]
          xl:grid-cols-[250px_minmax(0,1fr)]
        "
      >
        {/* Desktop filters */}

        <aside
          aria-label="Filtros de pedidos"
          className="
            hidden min-w-0

            lg:sticky lg:top-24 lg:block
            lg:border-r lg:border-border/60
            lg:pr-3
          "
        >
          <OrdersFilters {...filtersProps} isFetching={vm.isFetching} />
          <PharmacyOrderDateFilters
            value={vm.dateFilter}
            onChange={vm.setDateFilter}
          />
        </aside>

        {/* Results */}

        <section
          ref={resultsRef}
          aria-label="Pedidos de la farmacia"
          aria-busy={vm.isFetching}
          className="
            min-w-0 scroll-mt-24
            space-y-5
          "
        >
          <OrdersResultsToolbar
            total={vm.total}
            historyTotal={vm.historyTotal}
            search={vm.search}
            status={vm.status}
            sort={vm.sort}
            fetching={vm.isFetching}
            onSort={vm.setSort}
            onClearSearch={() => vm.setSearch("")}
            onClearStatus={() => vm.setStatus("all")}
            onReset={vm.resetFilters}
            onRefresh={() => void refreshOrders()}
            additionalFilters={
              dateFilterLabel
                ? [
                    {
                      key: "date",
                      label: dateFilterLabel,
                      clear: () =>
                        vm.setDateFilter({
                          period: "all",
                        }),
                    },
                  ]
                : []
            }
          />

          {/* Error */}

          {vm.isError ? (
            <div
              role="alert"
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-4

                rounded-2xl border border-dashed
                border-slate-200 bg-white
                p-6 text-center

                dark:border-slate-800
                dark:bg-slate-900
              "
            >
              <div
                className="
                  flex size-12 items-center
                  justify-center rounded-full

                  bg-destructive/10
                  text-destructive
                "
              >
                <AlertCircle className="size-6" />
              </div>

              <div className="space-y-1">
                <h3 className="font-semibold">
                  No pudimos consultar los pedidos
                </h3>

                <p className="text-sm text-muted-foreground">
                  Intentá actualizar el listado.
                </p>
              </div>

              <Button
                type="button"
                variant="outline"
                disabled={vm.isFetching}
                onClick={() => void vm.list.refetch()}
                className="
                  cursor-pointer gap-2 rounded-xl

                  hover:bg-brand-soft
                  hover:text-brand-text
                "
              >
                <RefreshCw className="size-4" />
                Reintentar
              </Button>
            </div>
          ) : loading ? (
            /* Loading */

            <div
              aria-busy="true"
              className="
                space-y-2 rounded-2xl
                border border-slate-200
                bg-white p-4

                dark:border-slate-800
                dark:bg-slate-900
              "
            >
              <Skeleton className="h-10 rounded-xl" />

              {Array.from({ length: Math.min(vm.limit, 6) }, (_, index) => (
                <Skeleton key={index} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : vm.orders.length > 0 ? (
            /* Orders */

            <PharmacyOrdersTable orders={vm.orders} onDetail={openOrder} />
          ) : (
            /* Empty state */

            <div
              className="
                flex min-h-64 flex-col
                items-center justify-center gap-4

                rounded-2xl border border-dashed
                border-slate-200 bg-white
                p-6 text-center

                dark:border-slate-800
                dark:bg-slate-900
              "
            >
              <div
                className="
                  flex size-14 items-center
                  justify-center rounded-full

                  bg-brand-soft text-brand-text
                "
              >
                <PackageSearch className="size-7" />
              </div>

              <div className="space-y-1">
                <h3 className="font-semibold">
                  {vm.historyTotal === 0
                    ? "Todavía no recibiste pedidos"
                    : "No encontramos pedidos"}
                </h3>

                <p className="max-w-sm text-sm text-muted-foreground">
                  {vm.historyTotal === 0
                    ? "Los pedidos realizados por tus clientes aparecerán en esta sección."
                    : "Probá con otra búsqueda o cambiá el estado seleccionado."}
                </p>
              </div>

              {hasFilters && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={vm.resetFilters}
                  className="
                    cursor-pointer rounded-xl

                    hover:bg-brand-soft
                    hover:text-brand-text
                  "
                >
                  Limpiar filtros
                </Button>
              )}
            </div>
          )}

          {/* Pagination */}

          {!vm.isError &&
            !loading &&
            vm.total !== undefined &&
            vm.total > 0 && (
              <OrdersPagination
                page={vm.page}
                total={vm.total}
                pageSize={vm.limit}
                fetching={vm.isFetching}
                onPageChange={changePage}
                onPageSizeChange={changePageSize}
              />
            )}
        </section>
      </div>

      {/* Mobile filters */}

      <OrdersMobileFilters
        dialogRef={filtersDialogRef}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        {...filtersProps}
        total={vm.total}
        isFetching={vm.isFetching}
        hasFilters={hasFilters}
        onReset={vm.resetFilters}
      >
        <PharmacyOrderDateFilters
          value={vm.dateFilter}
          onChange={vm.setDateFilter}
        />
      </OrdersMobileFilters>

      {/* Order detail */}

      {vm.selectedId && (
        <PharmacyOrderDetailDialog
          key={vm.selectedId}
          owner={owner}
          orderId={vm.selectedId}
          onClose={closeOrder}
          onOrderChanged={refreshOrders}
          initialAction={quickAction}
        />
      )}
    </>
  );
}
