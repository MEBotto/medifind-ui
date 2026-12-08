import { ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useState } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  History,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { getOrderPaginationItems } from "@/features/orders/orderPagination";
import { OrdersSelect } from "@/features/orders/components/OrdersSelect";
import {
  useGetStockMovementsQuery,
  type MovementKind,
  type StockMovement,
} from "../stockApi";
import type { InventoryOwner } from "../inventoryApi";
const labels: Record<MovementKind, string> = {
  OPENING: "Saldo de apertura",
  INITIAL: "Stock inicial",
  RESTOCK: "Reposición",
  RESERVATION: "Reserva",
  CANCELLATION: "Cancelación",
  ADJUSTMENT: "Ajuste manual",
  DAMAGED: "Deteriorado",
  EXPIRED: "Vencido",
  OTHER: "Otro",
};
const kinds = [
  { value: "all", label: "Todos los motivos" },
  ...Object.entries(labels).map(([value, label]) => ({ value, label })),
] as { value: MovementKind | "all"; label: string }[];
const sizes = [6, 12, 24, 48].map((value) => ({ value, label: String(value) }));
const surface =
  "min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";
const control =
  "cursor-pointer rounded-xl hover:border-brand/30 hover:bg-brand-soft hover:text-brand-text disabled:cursor-not-allowed";
const dateFormat = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Argentina/Buenos_Aires",
});
const actor = (row: StockMovement) =>
  row.actorKind === "SYSTEM"
    ? "Sistema"
    : row.actorKind === "CUSTOMER"
      ? "Cliente"
      : row.actorName
        ? `@${row.actorName}`
        : "Personal de farmacia";
const signed = (n: number) => `${n > 0 ? "+" : ""}${n.toLocaleString("es-AR")}`;
function MovementRow({ row }: { row: StockMovement }) {
  return (
    <tr className="border-b border-border/60 last:border-b-0 hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
      <td className="px-4 py-4">
        <div className="font-semibold wrap-anywhere">{row.productName}</div>
        <div className="mt-1 text-xs text-muted-foreground">
          {dateFormat.format(new Date(row.createdAt))}
        </div>
      </td>
      <td className="px-4 py-4">
        <span className="rounded-full bg-brand-soft px-2 py-1 text-xs font-medium text-brand-text">
          {labels[row.kind]}
        </span>
        {row.notes && (
          <p className="mt-2 max-w-56 wrap-anywhere text-xs text-muted-foreground">
            {row.notes}
          </p>
        )}
        {row.orderId && (
          <p className="mt-1 text-xs text-muted-foreground" title={row.orderId}>
            Pedido {row.orderId.slice(0, 8)}…
          </p>
        )}
      </td>
      <td
        className={cn(
          "px-4 py-4 text-right font-semibold tabular-nums",
          row.kind === "OPENING"
            ? "text-muted-foreground"
            : row.delta < 0
              ? "text-red-700 dark:text-red-300"
              : "text-emerald-700 dark:text-emerald-300",
        )}
      >
        {row.kind === "OPENING" ? "—" : signed(row.delta)}
      </td>
      <td className="whitespace-nowrap px-4 py-4 text-right tabular-nums">
        {row.kind === "OPENING" ? "—" : row.beforeQuantity} →{" "}
        <strong>{row.afterQuantity}</strong>
      </td>
      <td className="px-4 py-4 text-xs text-muted-foreground">{actor(row)}</td>
    </tr>
  );
}
export function StockMovementsContent({ owner }: { owner: InventoryOwner }) {
  const [search, setSearch] = useState("");
  const [kind, setKind] = useState<MovementKind | "all">("all");
  const [direction, setDirection] = useState<"all" | "in" | "out">("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const term = search.trim();
  const debounced = useDebounce(term, 350);
  const waiting = term !== debounced;
  const badRange = Boolean(from && to && from > to);
  const query = useGetStockMovementsQuery(
    {
      ...owner,
      page,
      limit,
      search: debounced || undefined,
      kind: kind === "all" ? undefined : kind,
      direction: direction === "all" ? undefined : direction,
      dateFrom: from || undefined,
      dateTo: to || undefined,
    },
    {
      skip: waiting || badRange,
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  const data = query.currentData;
  const loading = waiting || query.isFetching || (!data && !query.isError);
  const actual = data?.page ?? page;
  const total = data?.total ?? 0;
  const pages = data?.totalPages ?? 0;
  function reset() {
    setSearch("");
    setKind("all");
    setDirection("all");
    setFrom("");
    setTo("");
    setPage(1);
  }
  const cards = [
    {
      label: "Entradas",
      value: data?.summary.entries,
      icon: ArrowDownLeft,
      color:
        "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
    },
    {
      label: "Salidas",
      value: data?.summary.exits,
      icon: ArrowUpRight,
      color: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
    },
    {
      label: "Movimientos",
      value: data?.summary.count,
      icon: History,
      color: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
    },
  ];
  return (
    <div className="min-w-0 space-y-5">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {cards.map((c) => (
          <div
            key={c.label}
            className={cn(surface, "flex items-center gap-3 p-4")}
          >
            <div
              className={cn(
                "flex size-11 shrink-0 items-center justify-center rounded-xl",
                c.color,
              )}
            >
              <c.icon className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">{c.label}</p>
              <p className="text-2xl font-bold tabular-nums">
                {waiting || badRange
                  ? "—"
                  : (c.value?.toLocaleString("es-AR") ?? "—")}
              </p>
            </div>
          </div>
        ))}
      </div>
      <section className={cn(surface, "space-y-4 p-4")}>
        <div className="mf-filter-bar relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            aria-label="Buscar movimientos"
            maxLength={120}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar producto..."
            className="h-11 rounded-xl pl-10 placeholder:text-slate-400 dark:placeholder:text-slate-500"
          />
        </div>
        <div className="mf-filter-bar mf-filter-row flex flex-wrap items-end gap-3">
          <OrdersSelect
            label="Motivo"
            value={kind}
            options={kinds}
            onChange={(v) => {
              setKind(v);
              setPage(1);
            }}
          />
          <OrdersSelect
            label="Tipo"
            value={direction}
            options={[
              { value: "all", label: "Todos" },
              { value: "in", label: "Entradas" },
              { value: "out", label: "Salidas" },
            ]}
            onChange={(v) => {
              setDirection(v);
              setPage(1);
            }}
          />
          <label className="space-y-1 text-xs text-muted-foreground">
            Desde
            <Input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setPage(1);
              }}
              aria-invalid={badRange}
              className="h-10 rounded-xl dark:scheme-dark aria-invalid:border-red-500"
            />
          </label>
          <label className="space-y-1 text-xs text-muted-foreground">
            Hasta
            <Input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setPage(1);
              }}
              aria-invalid={badRange}
              className="h-10 rounded-xl dark:scheme-dark aria-invalid:border-red-500"
            />
          </label>
          <ResetFiltersButton
            type="button"
            variant="outline"
            onClick={reset}
            className={control}
          >
            Limpiar filtros
          </ResetFiltersButton>
        </div>
        {badRange && (
          <p role="alert" className="text-sm text-destructive">
            La fecha final debe ser igual o posterior a la inicial.
          </p>
        )}
      </section>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">Historial de movimientos</h2>
          <p className="text-sm text-muted-foreground">
            Cantidades disponibles para reserva · horario de Argentina
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={loading || badRange}
          onClick={() => void query.refetch()}
          className={cn(control, "gap-2")}
        >
          <RefreshCw
            className={cn("size-4", query.isFetching && "animate-spin")}
          />
          Actualizar
        </Button>
      </div>
      {badRange ? (
        <div
          className={cn(
            surface,
            "p-8 text-center text-sm text-muted-foreground",
          )}
        >
          Corregí las fechas para consultar el historial.
        </div>
      ) : waiting || (!data && !query.isError) ? (
        <div className={cn(surface, "space-y-3 p-4")}>
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-14 rounded-xl" />
          ))}
        </div>
      ) : query.isError ? (
        <div
          className={cn(
            surface,
            "flex flex-col items-center gap-3 p-8 text-center",
          )}
        >
          <AlertCircle className="size-8 text-destructive" />
          <p>No pudimos consultar los movimientos.</p>
          <Button
            variant="outline"
            type="button"
            className={control}
            onClick={() => void query.refetch()}
          >
            Reintentar
          </Button>
        </div>
      ) : !total ? (
        <div
          className={cn(
            surface,
            "flex flex-col items-center gap-3 p-8 text-center",
          )}
        >
          <History className="size-8 text-brand-text" />
          <p className="font-medium">No encontramos movimientos</p>
          <p className="text-sm text-muted-foreground">
            Probá otros filtros o registrá un movimiento desde Inventario.
          </p>
        </div>
      ) : (
        <>
          <div className={cn(surface, "catalog-scrollbar overflow-x-auto")}>
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-border bg-slate-50 text-xs text-muted-foreground dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">Producto / fecha</th>
                  <th className="px-4 py-3">Motivo</th>
                  <th className="px-4 py-3 text-right">Variación</th>
                  <th className="px-4 py-3 text-right">Stock</th>
                  <th className="px-4 py-3">Responsable</th>
                </tr>
              </thead>
              <tbody>
                {data?.movements.map((row) => (
                  <MovementRow row={row} key={row.id} />
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 pt-4">
            <div className="flex flex-wrap items-center gap-4">
              <p className="text-sm text-muted-foreground">
                Mostrando{" "}
                <strong>
                  {(actual - 1) * limit + 1}–{Math.min(actual * limit, total)}
                </strong>{" "}
                de {total}
              </p>
              <OrdersSelect
                label="Mostrar"
                value={limit}
                options={sizes}
                onChange={(v) => {
                  setLimit(v);
                  setPage(1);
                }}
                disabled={loading}
              />
            </div>
            {pages > 1 && (
              <nav
                aria-label="Paginación de movimientos"
                className="ml-auto flex flex-wrap items-center gap-1.5"
              >
                <Button
                  size="icon"
                  variant="outline"
                  type="button"
                  aria-label="Anterior"
                  disabled={loading || actual === 1}
                  onClick={() => setPage(actual - 1)}
                  className={control}
                >
                  <ChevronLeft className="size-4" />
                </Button>
                {getOrderPaginationItems(actual, pages).map((item) =>
                  typeof item === "number" ? (
                    <Button
                      key={item}
                      type="button"
                      size="icon"
                      aria-current={actual === item ? "page" : undefined}
                      disabled={loading}
                      variant={actual === item ? "default" : "outline"}
                      onClick={() => setPage(item)}
                      className={cn(
                        control,
                        actual === item &&
                          "bg-brand text-brand-foreground hover:bg-brand-hover",
                      )}
                    >
                      {item}
                    </Button>
                  ) : (
                    <span key={item}>…</span>
                  ),
                )}
                <Button
                  size="icon"
                  variant="outline"
                  type="button"
                  aria-label="Siguiente"
                  disabled={loading || actual === pages}
                  onClick={() => setPage(actual + 1)}
                  className={control}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </nav>
            )}
          </div>
        </>
      )}
      <p className="text-xs text-muted-foreground">
        El saldo de apertura es una fotografía del stock al instalar el
        historial. No representa entradas históricas y no se suma a las entradas
        del período.
      </p>
    </div>
  );
}
