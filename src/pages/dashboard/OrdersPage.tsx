import { useRef, useState } from "react";
import { AlertCircle, Package, RefreshCw } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";
import { useMyOrders } from "@/features/orders/useMyOrders";
import type { OrderOwner } from "@/features/orders/orderTypes";
import type { OrderPageSize } from "@/features/orders/orderPagination";
import { OrdersHeader } from "@/features/orders/components/OrdersHeader";
import { OrdersSearchBar } from "@/features/orders/components/OrdersSearchBar";
import { OrdersFilters } from "@/features/orders/components/OrdersFilters";
import { OrdersMobileFilters } from "@/features/orders/components/OrdersMobileFilters";
import { OrdersResultsToolbar } from "@/features/orders/components/OrdersResultsToolbar";
import { OrdersPagination } from "@/features/orders/components/OrdersPagination";
import { OrderCard } from "@/features/orders/components/OrderCard";
import { OrderDetailDialog } from "@/features/orders/components/OrderDetailDialog";

function CustomerOrders({ owner }: { owner: OrderOwner }) {
  const vm = useMyOrders(owner);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const resultsRef = useRef<HTMLElement>(null);
  const filtersDialogRef = useRef<HTMLDialogElement>(null);
  function openFilters() {
    const dialog = filtersDialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setFiltersOpen(true);
  }
  const hasFilters = Boolean(vm.search.trim() || vm.status !== "all");
  const filtersProps = {
    status: vm.status,
    stateCounts: vm.stateCounts,
    onStatus: vm.setStatus,
  };
  const loading = !vm.isError && (vm.isFetching || !vm.data);
  function scrollToResults() {
    resultsRef.current?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
      block: "start",
    });
  }
  function changePage(page: number) {
    if (page !== vm.page && page >= 1) {
      vm.setPage(page);
      scrollToResults();
    }
  }
  function changePageSize(size: OrderPageSize) {
    if (size !== vm.limit) {
      vm.setPageSize(size);
      scrollToResults();
    }
  }
  return (
    <div className="mx-auto w-full max-w-450 min-w-0 space-y-6 pb-8">
      <OrdersHeader />
      <OrdersSearchBar
        search={vm.search}
        isDebouncing={vm.isDebouncing}
        onSearch={vm.setSearch}
        filtersOpen={filtersOpen}
        hasStatus={vm.status !== "all"}
        onToggleFilters={openFilters}
      />

      <div className="grid min-w-0 items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)] 2xl:grid-cols-[270px_minmax(0,1fr)]">
        <aside
          aria-label="Filtros de pedidos"
          className="hidden min-w-0 lg:sticky lg:top-24 lg:block lg:border-r lg:border-border/60 lg:pr-3"
        >
          <OrdersFilters {...filtersProps} isFetching={vm.isFetching} />{" "}
        </aside>
        <section
          ref={resultsRef}
          aria-label="Historial de pedidos"
          aria-busy={vm.isFetching}
          className="min-w-0 scroll-mt-24 space-y-5"
        >
          <OrdersResultsToolbar
            total={vm.total}
            historyTotal={vm.historyTotal}
            search={vm.search}
            status={vm.status}
            sort={vm.sort}
            fetching={vm.isFetching}
            onSort={vm.setSort}
            onRefresh={() => void vm.list.refetch()}
            onClearSearch={() => vm.setSearch("")}
            onClearStatus={() => vm.setStatus("all")}
            onReset={vm.resetFilters}
          />
          {vm.isError ? (
            <div
              role="alert"
              className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="size-6" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold">
                  No pudimos consultar tus pedidos
                </h3>
                <p className="text-sm text-muted-foreground">
                  Intentá actualizar el historial.
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                disabled={vm.isFetching}
                onClick={() => void vm.list.refetch()}
                className="cursor-pointer gap-2 rounded-xl hover:bg-brand-soft hover:text-brand-text"
              >
                <RefreshCw className="size-4" />
                Reintentar
              </Button>
            </div>
          ) : loading ? (
            <div
              aria-busy="true"
              className="grid gap-4 xl:grid-cols-2 2xl:grid-cols-3"
            >
              {Array.from({ length: Math.min(vm.limit, 6) }, (_, i) => (
                <Skeleton key={i} className="h-56 rounded-2xl" />
              ))}
            </div>
          ) : vm.orders.length ? (
            <div className="grid min-w-0 items-start gap-4 xl:grid-cols-2 2xl:grid-cols-3">
              {vm.orders.map((order) => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onDetail={vm.openDetail}
                />
              ))}
            </div>
          ) : (
            <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900">
              <div className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-text">
                <Package className="size-7" />
              </div>
              <div className="space-y-1">
                <h3 className="font-semibold">
                  {vm.historyTotal === 0
                    ? "Todavía no realizaste pedidos"
                    : "No encontramos pedidos"}
                </h3>
                <p className="max-w-sm text-sm text-muted-foreground">
                  {vm.historyTotal === 0
                    ? "Explorá el catálogo para encontrar los productos que necesitás."
                    : "Probá con otra búsqueda o cambiá el estado seleccionado."}
                </p>
              </div>
              {vm.historyTotal === 0 ? (
                <Button
                  asChild
                  className="cursor-pointer rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
                >
                  <Link to={catalogRoutes.products}>Explorar productos</Link>
                </Button>
              ) : hasFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={vm.resetFilters}
                  className="cursor-pointer rounded-xl hover:bg-brand-soft hover:text-brand-text"
                >
                  Limpiar filtros
                </Button>
              ) : null}
            </div>
          )}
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
      <OrdersMobileFilters
        dialogRef={filtersDialogRef}
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        {...filtersProps}
        total={vm.total}
        isFetching={vm.isFetching}
        hasFilters={hasFilters}
        onReset={vm.resetFilters}
      />
      {vm.selectedId && (
        <OrderDetailDialog
          key={vm.selectedId}
          owner={owner}
          orderId={vm.selectedId}
          onClose={vm.closeDetail}
        />
      )}
    </div>
  );
}

export default function OrdersPage() {
  const user = useAppSelector((state) => state.auth.session?.user);
  const generation = useAppSelector((state) => state.auth.generation);
  if (!user || user.role !== "CUSTOMER")
    return (
      <div className="mx-auto w-full max-w-450 min-w-0 space-y-6 pb-8">
        <OrdersHeader />
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-muted-foreground dark:border-slate-800 dark:bg-slate-900">
          El historial de pedidos está disponible para cuentas de cliente.
        </div>
      </div>
    );
  return (
    <CustomerOrders
      key={`${user.id}:${generation}`}
      owner={{ userId: user.id, generation }}
    />
  );
}
