import type { InventoryProduct } from "@/features/inventory/inventoryApi";
import { ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  ClipboardPlus,
  Clock3,
  ImagePlus,
  FlaskConical,
  Package,
  RefreshCw,
  Search,
  Shapes,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { OrdersSelect } from "@/features/orders/components/OrdersSelect";
import { getOrderPaginationItems } from "@/features/orders/orderPagination";
import { formatOrderDate } from "@/features/orders/orderPresentation";
import type { InventoryOwner } from "@/features/inventory/inventoryApi";
import {
  useGetMyCatalogRequestsPageQuery,
  type CatalogRequest,
  type CatalogRequestType,
  type RequestStatus,
} from "../catalogRequestsApi";
import { CatalogRequestDialog } from "./CatalogRequestDialog";
import { requestTypeLabels } from "../catalogRequest.constants";
import { RequestImageGallery } from "./RequestImageGallery";
import { CatalogReviewDetails } from "./CatalogReviewDetails";

const surface =
  "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";
const outline =
  "cursor-pointer rounded-xl hover:border-brand/30 hover:bg-brand-soft hover:text-brand-text disabled:cursor-not-allowed";
const states = {
  PENDING: {
    label: "Pendientes",
    singular: "Pendiente",
    icon: Clock3,
    color:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  },
  APPROVED: {
    label: "Aprobadas",
    singular: "Aprobada",
    icon: CheckCircle2,
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  REJECTED: {
    label: "Rechazadas",
    singular: "Rechazada",
    icon: XCircle,
    color: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
  },
} as const;
const stateKeys: RequestStatus[] = ["PENDING", "APPROVED", "REJECTED"];
type StatusFilter = RequestStatus | "all";
type TypeFilter = CatalogRequestType | "all";
type Sort = "newest" | "oldest";
const statusOptions: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  ...stateKeys.map((value) => ({ value, label: states[value].label })),
];
const typeOptions: { value: TypeFilter; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "PRODUCT", label: "Productos" },
  { value: "PRODUCT_IMAGES", label: "Imágenes" },
  { value: "LABORATORY", label: "Laboratorios" },
  { value: "CATEGORY", label: "Categorías" },
];
const sortOptions: { value: Sort; label: string }[] = [
  { value: "newest", label: "Más recientes" },
  { value: "oldest", label: "Más antiguas" },
];
const pageSizes = [6, 12, 24, 48].map((value) => ({
  value,
  label: String(value),
}));

function RequestDetails({ request }: { request: CatalogRequest }) {
  const p = request.type === "PRODUCT" ? request.payload : null;
  return (
    <div className="min-w-0 space-y-3 border-t border-border/60 px-4 py-4 text-sm sm:px-5">
      <dl className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs text-muted-foreground">Tipo</dt>
          <dd>{requestTypeLabels[request.type]}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Fecha de revisión</dt>
          <dd>
            {request.reviewedAt
              ? formatOrderDate(request.reviewedAt)
              : "Pendiente"}
          </dd>
        </div>
        {p && (
          <>
            <div>
              <dt className="text-xs text-muted-foreground">Laboratorio</dt>
              <dd className="wrap-anywhere">
                {request.laboratoryName ??
                  (p.laboratoryId
                    ? "Referencia no disponible"
                    : p.parentRequestId
                      ? "Solicitud de laboratorio vinculada"
                      : "No informado")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Categoría</dt>
              <dd className="wrap-anywhere">
                {request.categoryName ??
                  (p.categoryId ? "Referencia no disponible" : "No informada")}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Presentación</dt>
              <dd className="wrap-anywhere">
                {p.presentation || "No informada"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">
                Dosis / contenido
              </dt>
              <dd className="wrap-anywhere">
                {[p.dose, p.unit]
                  .filter((v) => v !== undefined && v !== "")
                  .join(" ") || "No informado"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">
                Código de barras
              </dt>
              <dd className="wrap-anywhere">{p.barcode || "No informado"}</dd>
            </div>
            {p.description && (
              <div className="sm:col-span-2">
                <dt className="text-xs text-muted-foreground">Descripción</dt>
                <dd className="wrap-anywhere whitespace-pre-wrap">
                  {p.description}
                </dd>
              </div>
            )}
          </>
        )}
      </dl>
      <CatalogReviewDetails request={request} />
      {request.status === "REJECTED" && (
        <div className="rounded-xl bg-red-50 p-3 text-red-700 dark:bg-red-950/40 dark:text-red-300">
          <p className="font-medium">Motivo del rechazo</p>
          <p className="mt-1 wrap-anywhere whitespace-pre-wrap text-sm">
            {request.rejectionReason || "No informado"}
          </p>
        </div>
      )}
      {request.status === "APPROVED" && request.type === "PRODUCT" && (
        <p className="rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
          La publicación está asociada a tu farmacia. Consultala en Inventario
          para revisar el precio, stock y activación.
        </p>
      )}
    </div>
  );
}

function RequestRow({
  request,
  owner,
}: {
  request: CatalogRequest;
  owner: InventoryOwner;
}) {
  const [expanded, setExpanded] = useState(false);
  const Icon =
    request.type === "PRODUCT_IMAGES"
      ? ImagePlus
      : request.type === "PRODUCT"
        ? Package
        : request.type === "LABORATORY"
          ? FlaskConical
          : Shapes;
  const state = states[request.status];
  return (
    <details
      onToggle={(event) => setExpanded(event.currentTarget.open)}
      className="group min-w-0 border-b border-border/60 last:border-b-0"
    >
      <summary className="flex min-w-0 cursor-pointer list-none flex-wrap items-center gap-3 p-4 hover:bg-slate-50 sm:flex-nowrap sm:px-5 dark:hover:bg-slate-800/50 [&::-webkit-details-marker]:hidden">
        <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1 basis-40 space-y-1">
          <h3 className="wrap-anywhere text-sm font-semibold">
            {request.payload.name}
          </h3>
          <p className="text-xs text-muted-foreground">
            {requestTypeLabels[request.type]} ·{" "}
            {formatOrderDate(request.createdAt)}
          </p>
        </div>
        <span
          className={cn(
            "inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium",
            state.color,
          )}
        >
          <state.icon className="size-3.5" />
          {state.singular}
        </span>
        <ChevronDown
          className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      {expanded && (
        <>
          <RequestDetails request={request} />
          {request.status === "PENDING" &&
            (request.type === "PRODUCT" ||
              request.type === "PRODUCT_IMAGES") && (
              <div className="px-4 pb-4 sm:px-5">
                <RequestImageGallery owner={owner} id={request.id} />
              </div>
            )}
        </>
      )}
    </details>
  );
}

export function CatalogRequestsContent({
  owner,
  requestType,
  onRequest,
  onClose,
  onUseExisting,
}: {
  owner: InventoryOwner;
  requestType: CatalogRequestType | null;
  onRequest: (type: CatalogRequestType) => void;
  onClose: () => void;
  onUseExisting?: (product: InventoryProduct) => void;
}) {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [type, setType] = useState<TypeFilter>("all");
  const [sort, setSort] = useState<Sort>("newest");
  const [search, setSearch] = useState("");
  const [requestedPage, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const busy = useRef(false);
  const term = search.trim();
  const debounced = useDebounce(term, 350);
  const waiting = term !== debounced;
  const query = useGetMyCatalogRequestsPageQuery(
    {
      ...owner,
      page: requestedPage,
      limit,
      ...(status !== "all" ? { status } : {}),
      ...(type !== "all" ? { type } : {}),
      ...(debounced ? { search: debounced } : {}),
      sort,
    },
    {
      skip: waiting,
      refetchOnMountOrArgChange: true,
      refetchOnReconnect: true,
      refetchOnFocus: true,
    },
  );
  const data = query.currentData;
  const fetching = query.isFetching || waiting;
  const filtered = Boolean(
    term || status !== "all" || type !== "all" || sort !== "newest",
  );
  const reset = () => {
    setStatus("all");
    setType("all");
    setSort("newest");
    setSearch("");
    setPage(1);
  };
  const close = () => {
    if (!busy.current) onClose();
  };
  async function refresh() {
    if (!query.isUninitialized) await query.refetch().unwrap();
  }
  return (
    <div className="min-w-0 space-y-5">
      <section
        aria-label="Resumen de solicitudes"
        className="grid grid-cols-1 gap-3 sm:grid-cols-3"
      >
        {stateKeys.map((key) => {
          const entry = states[key];
          const Icon = entry.icon;
          return (
            <button
              key={key}
              type="button"
              aria-pressed={status === key}
              onClick={() => {
                setStatus(status === key ? "all" : key);
                setType("all");
                setSearch("");
                setPage(1);
              }}
              className={cn(
                surface,
                "flex min-w-0 cursor-pointer items-center gap-4 p-4 text-left transition-colors hover:border-brand/40",
                status === key &&
                  "border-brand ring-1 ring-brand/20 dark:border-brand",
              )}
            >
              <div
                className={cn(
                  "flex size-12 shrink-0 items-center justify-center rounded-xl",
                  entry.color,
                )}
              >
                <Icon className="size-6" />
              </div>
              <div className="min-w-0">
                <p className="text-sm text-muted-foreground">{entry.label}</p>
                <p className="text-2xl font-bold tabular-nums">
                  {data?.summary[key] ?? "—"}
                </p>
              </div>
            </button>
          );
        })}
      </section>
      <div className={cn(surface, "space-y-3 p-3 sm:p-4")}>
        <div className="mf-filter-bar mf-filter-row flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-48">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Buscar solicitudes"
              value={search}
              maxLength={120}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Buscar por nombre..."
              className="h-11 rounded-xl pl-10"
            />
          </div>
          <Button
            type="button"
            onClick={() => onRequest("PRODUCT")}
            className="h-11 cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
          >
            <ClipboardPlus className="size-4" /> Nueva solicitud
          </Button>
        </div>
        <div className="mf-filter-bar mf-filter-row flex flex-wrap items-center gap-3 border-t border-border/60 pt-3">
          <OrdersSelect
            label="Estado"
            value={status}
            options={statusOptions}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          />
          <OrdersSelect
            label="Tipo"
            value={type}
            options={typeOptions}
            onChange={(v) => {
              setType(v);
              setPage(1);
            }}
          />
          <OrdersSelect
            label="Ordenar"
            value={sort}
            options={sortOptions}
            onChange={(v) => {
              setSort(v);
              setPage(1);
            }}
          />
          {filtered && (
            <ResetFiltersButton
              type="button"
              variant="ghost"
              size="sm"
              onClick={reset}
              className="cursor-pointer text-brand-text"
            >
              Limpiar filtros
            </ResetFiltersButton>
          )}
        </div>
      </div>
      <section className="min-w-0 space-y-3" aria-busy={fetching}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">Historial de solicitudes</h2>
            <p className="text-sm text-muted-foreground">
              {fetching
                ? "Actualizando solicitudes..."
                : data
                  ? `${data.total} solicitudes${filtered ? " encontradas" : " de tu farmacia"}`
                  : "Consultá el estado de tus altas"}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={fetching || query.isUninitialized}
            onClick={() => void refresh().catch(() => undefined)}
            className={outline}
          >
            <RefreshCw className={cn("size-4", fetching && "animate-spin")} />{" "}
            Actualizar
          </Button>
        </div>
        {query.isError && !waiting ? (
          <div
            role="alert"
            className={cn(
              surface,
              "flex min-h-56 flex-col items-center justify-center gap-3 p-6 text-center",
            )}
          >
            <AlertCircle className="size-8 text-destructive" />
            <h3 className="font-semibold">No pudimos cargar tus solicitudes</h3>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refresh().catch(() => undefined)}
              className={outline}
            >
              Reintentar
            </Button>
          </div>
        ) : waiting || !data ? (
          <div className={cn(surface, "space-y-4 p-4")}>
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Skeleton className="size-11 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
              </div>
            ))}
          </div>
        ) : !data.requests.length ? (
          <div
            className={cn(
              surface,
              "flex min-h-56 flex-col items-center justify-center gap-3 p-6 text-center",
            )}
          >
            <div className="flex size-14 items-center justify-center rounded-full bg-brand-soft text-brand-text">
              <ClipboardList className="size-7" />
            </div>
            <h3 className="font-semibold">
              {filtered
                ? "No encontramos solicitudes"
                : "Todavía no hay solicitudes"}
            </h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              {filtered
                ? "Cambiá los filtros para ver más resultados."
                : "Podés solicitar productos, laboratorios o categorías que todavía no existen."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={filtered ? reset : () => onRequest("PRODUCT")}
              className={outline}
            >
              {filtered ? "Limpiar filtros" : "Nueva solicitud"}
            </Button>
          </div>
        ) : (
          <>
            <div className={cn(surface, "overflow-hidden")}>
              {data.requests.map((request) => (
                <RequestRow key={request.id} request={request} owner={owner} />
              ))}
            </div>
            <div
              className="flex min-w-0 flex-wrap items-center justify-between gap-3 border-t border-border/60 px-4 pt-4 sm:px-5"
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
              }}
            >
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="text-muted-foreground">
                  Mostrando{" "}
                  <strong className="text-foreground">
                    {(data.page - 1) * data.limit + 1}–
                    {Math.min(data.page * data.limit, data.total)}
                  </strong>{" "}
                  de {data.total}
                </span>
                <OrdersSelect
                  label="Mostrar"
                  value={limit}
                  options={pageSizes}
                  disabled={fetching}
                  onChange={(v) => {
                    setLimit(v);
                    setPage(1);
                  }}
                />
              </div>
              {data.totalPages > 1 && (
                <nav
                  aria-label="Paginación de solicitudes"
                  className="ml-auto flex flex-wrap items-center gap-1.5"
                  style={{ marginLeft: "auto" }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={fetching || data.page === 1}
                    onClick={() => setPage(data.page - 1)}
                    className={outline}
                  >
                    Anterior
                  </Button>
                  {getOrderPaginationItems(data.page, data.totalPages).map(
                    (item) =>
                      typeof item === "number" ? (
                        <Button
                          key={item}
                          type="button"
                          variant={item === data.page ? "default" : "outline"}
                          size="icon"
                          aria-current={item === data.page ? "page" : undefined}
                          disabled={fetching}
                          onClick={() => setPage(item)}
                          className={cn(
                            "size-9 cursor-pointer rounded-xl",
                            item === data.page &&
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
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={fetching || data.page === data.totalPages}
                    onClick={() => setPage(data.page + 1)}
                    className={outline}
                  >
                    Siguiente
                  </Button>
                </nav>
              )}
            </div>
          </>
        )}
      </section>
      <Dialog
        open={requestType !== null}
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        {requestType && (
          <CatalogRequestDialog
            key={requestType}
            owner={owner}
            initialType={requestType}
            onUseExisting={onUseExisting}
            onClose={close}
            onBusyChange={(value) => {
              busy.current = value;
            }}
            onSaved={async () => {
              reset();
              await refresh();
            }}
          />
        )}
      </Dialog>
    </div>
  );
}
