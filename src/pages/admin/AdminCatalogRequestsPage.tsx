import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  Eye,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  FilterBar,
  FilterField,
  ResetFiltersButton,
} from "@/components/common/filters/FilterControls";
import {
  AdminHeading,
  Pager,
  QueryError,
  control,
  outline,
  panel,
} from "@/features/admin/AdminShared";
import { useDebouncedSearch } from "@/hooks/useDebouncedSearch";
import { cn } from "@/lib/utils";
import type { AdminOwner } from "@/features/admin/adminApi";
import type {
  CatalogRequest,
  CatalogRequestType,
  RequestStatus,
} from "@/features/catalog/catalogRequestsApi";
import { useAdminCatalogRequestsQuery } from "@/features/admin/catalog/adminRequestsApi";
import {
  RequestPharmacyPicker,
  type NamedOption,
} from "@/features/admin/catalog/RequestPickers";
import { RequestReviewDialog } from "@/features/admin/catalog/RequestReviewDialog";
import { requestTypeLabel } from "@/features/admin/catalog/requestReviewForm";

const statuses = {
  PENDING: "Pendiente",
  APPROVED: "Aprobada",
  REJECTED: "Rechazada",
};
const statusColor = {
  PENDING: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  APPROVED: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  REJECTED: "bg-destructive/10 text-destructive",
};
const date = (value: string) =>
  new Intl.DateTimeFormat("es-AR", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "America/Argentina/Buenos_Aires",
    hourCycle: "h23",
  }).format(new Date(value));
export default function AdminCatalogRequestsPage() {
  const owner = useOutletContext<AdminOwner>();
  const { search, setSearch, term, page, setPage, reset } =
    useDebouncedSearch();
  const [status, setStatus] = useState<RequestStatus | "">("PENDING");
  const [type, setType] = useState<CatalogRequestType | "">("");
  const [pharmacy, setPharmacy] = useState<NamedOption | null>(null);
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [limit, setLimit] = useState(10);
  const [selected, setSelected] = useState<CatalogRequest | null>(null);
  const query = useAdminCatalogRequestsQuery(
    {
      owner,
      page,
      limit,
      sort,
      ...(term ? { search: term } : {}),
      ...(status ? { status } : {}),
      ...(type ? { type } : {}),
      ...(pharmacy ? { pharmacyId: pharmacy.id } : {}),
    },
    { refetchOnMountOrArgChange: true },
  );
  const data = query.currentData;
  const summary = data?.summary;
  const cards = [
    {
      label: "Totales",
      value: summary
        ? summary.PENDING + summary.APPROVED + summary.REJECTED
        : undefined,
      icon: ClipboardList,
      state: "" as const,
    },
    {
      label: "Pendientes",
      value: summary?.PENDING,
      icon: Clock,
      state: "PENDING" as const,
    },
    {
      label: "Aprobadas",
      value: summary?.APPROVED,
      icon: CheckCircle2,
      state: "APPROVED" as const,
    },
    {
      label: "Rechazadas",
      value: summary?.REJECTED,
      icon: XCircle,
      state: "REJECTED" as const,
    },
  ];
  function resetFilters() {
    reset();
    setStatus("PENDING");
    setType("");
    setPharmacy(null);
    setSort("newest");
    setLimit(10);
  }
  return (
    <div className="mx-auto max-w-450 min-w-0 space-y-5">
      <AdminHeading
        label="ADMINISTRACIÓN · CATÁLOGO"
        title="Solicitudes de catálogo"
        description="Revisá las propuestas de los farmacéuticos, evitá duplicados y mantené el catálogo oficial actualizado."
      />
      <section
        aria-label="Resumen por estado"
        className="grid grid-cols-2 gap-3 xl:grid-cols-4"
      >
        {cards.map(({ label, value, icon: Icon, state }) => (
          <button
            key={label}
            type="button"
            aria-pressed={status === state}
            className={cn(
              panel,
              "flex min-w-0 cursor-pointer items-center gap-3 text-left hover:border-brand/50",
              status === state && "border-brand/60 ring-1 ring-brand/30",
            )}
            onClick={() => {
              setStatus(state);
              setPage(1);
            }}
          >
            <span
              className={cn(
                "grid size-11 shrink-0 place-items-center rounded-xl",
                state ? statusColor[state] : "bg-brand-soft text-brand-text",
              )}
            >
              <Icon className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">
                {label}
              </span>
              <span className="block text-2xl font-bold tabular-nums">
                {value ?? "—"}
              </span>
            </span>
          </button>
        ))}
      </section>
      <p className="text-xs text-muted-foreground">
        Resumen{" "}
        {pharmacy ? `de ${pharmacy.name}` : "global de todas las farmacias"},
        independiente de los filtros de búsqueda, tipo y estado.
      </p>
      <section className={panel}>
        <FilterBar className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto]">
          <FilterField>
            Buscar solicitud
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className={cn(control, "pl-9")}
                maxLength={120}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nombre o farmacia…"
              />
            </div>
          </FilterField>
          <FilterField>
            Estado
            <select
              className={cn(control, "w-full")}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as RequestStatus | "");
                setPage(1);
              }}
            >
              <option value="">Todos</option>
              {Object.entries(statuses).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </FilterField>
          <FilterField>
            Tipo
            <select
              className={cn(control, "w-full")}
              value={type}
              onChange={(e) => {
                setType(e.target.value as CatalogRequestType | "");
                setPage(1);
              }}
            >
              <option value="">Todos</option>
              {Object.entries(requestTypeLabel).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </FilterField>
          <RequestPharmacyPicker
            owner={owner}
            value={pharmacy}
            onChange={(v) => {
              setPharmacy(v);
              setPage(1);
            }}
          />
          <ResetFiltersButton onClick={resetFilters} />
        </FilterBar>
      </section>
      {query.isError ? (
        <QueryError retry={() => void query.refetch()} />
      ) : !data ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <section className={cn(panel, "space-y-4")}>
          <div className="flex flex-wrap items-center gap-2">
            <ClipboardList className="size-5 text-brand-text" />
            <h2 className="font-semibold">Solicitudes</h2>
            <span role="status" className="text-xs text-muted-foreground">
              {query.isFetching ? "Actualizando…" : `${data.total} resultados`}
            </span>
            <label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
              Orden
              <select
                className={control}
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value as typeof sort);
                  setPage(1);
                }}
              >
                <option value="newest">Más recientes</option>
                <option value="oldest">Más antiguas</option>
              </select>
            </label>
            <Button
              type="button"
              variant="outline"
              size="icon"
              className={cn(outline, "size-10")}
              aria-label="Actualizar solicitudes"
              onClick={() => void query.refetch()}
              disabled={query.isFetching}
            >
              <RefreshCw
                className={cn("size-4", query.isFetching && "animate-spin")}
              />
            </Button>
          </div>
          <div
            className="catalog-scrollbar overflow-x-auto"
            aria-busy={query.isFetching}
            inert={query.isFetching}
          >
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  {["Solicitud", "Farmacia", "Estado", "Fecha", "Acciones"].map(
                    (label) => (
                      <th
                        key={label}
                        className={cn(
                          "p-3 font-medium",
                          label === "Acciones" && "w-px text-right",
                        )}
                      >
                        {label}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {data.requests.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/40"
                  >
                    <td className="p-3">
                      <p className="font-semibold">{request.payload.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {requestTypeLabel[request.type]}
                      </p>
                    </td>
                    <td className="p-3">{request.pharmacy?.name ?? "—"}</td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "inline-flex rounded-full px-2 py-1 text-xs font-medium",
                          statusColor[request.status],
                        )}
                      >
                        {statuses[request.status]}
                      </span>
                      {request.resolution === "LINKED" && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          Vinculada
                        </p>
                      )}
                    </td>
                    <td className="p-3 tabular-nums">
                      {date(request.createdAt)}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={outline}
                        onClick={() => setSelected(request)}
                      >
                        <Eye className="size-4" />
                        {request.status === "PENDING"
                          ? "Revisar"
                          : "Ver detalle"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.requests.length && (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No encontramos solicitudes con estos filtros.
              </p>
            )}
          </div>
          <Pager
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            limit={limit}
            onPage={setPage}
            onLimit={(v) => {
              setLimit(v);
              setPage(1);
            }}
          />
        </section>
      )}
      {selected && (
        <RequestReviewDialog
          key={selected.id}
          owner={owner}
          request={data?.requests.find((r) => r.id === selected.id) ?? selected}
          close={() => setSelected(null)}
        />
      )}
    </div>
  );
}
