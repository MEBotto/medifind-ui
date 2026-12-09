import type { InventoryProduct } from "@/features/inventory/inventoryApi";
import { ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Package,
  PackagePlus,
  PackageX,
  Pencil,
  RefreshCw,
  Search,
  SlidersHorizontal,
  TriangleAlert,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { useDebounce } from "@/hooks/useDebounce";
import { getProductName } from "@/features/catalog/utils/getProductName";
import { ProductImage } from "@/features/catalog/components/ProductImage";
import { OrdersSelect } from "@/features/orders/components/OrdersSelect";
import { getOrderPaginationItems } from "@/features/orders/orderPagination";
import {
  formatOrderDate,
  formatOrderMoney,
} from "@/features/orders/orderPresentation";
import {
  useGetInventoryPageQuery,
  type InventoryListing,
  type InventoryOwner,
  type InventorySort,
  type InventoryStatus,
  type InventorySummary,
} from "../inventoryApi";
import { ProductImageProposalDialog } from "@/features/catalog/components/ProductImageProposalDialog";
import { StockChangeDialog } from "./StockChangeDialog";
import { InventoryEditDialog } from "./InventoryEditDialog";

const STATUS_OPTIONS: readonly { value: InventoryStatus; label: string }[] = [
  { value: "all", label: "Todos" },
  { value: "active", label: "Activos" },
  { value: "inactive", label: "Inactivos" },
  { value: "low", label: "Stock bajo" },
  { value: "out", label: "Agotados" },
  { value: "unpriced", label: "Sin precio" },
];
const SORT_OPTIONS: readonly { value: InventorySort; label: string }[] = [
  { value: "recent", label: "Actualizados recientemente" },
  { value: "name", label: "Nombre (A-Z)" },
  { value: "stock_asc", label: "Menor stock" },
  { value: "stock_desc", label: "Mayor stock" },
];
const PAGE_OPTIONS = [6, 12, 24, 48].map((value) => ({
  value,
  label: String(value),
}));
const SUMMARY_ENTRIES = [
  {
    key: "total",
    status: "all",
    label: "Total de productos",
    icon: Package,
    color: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  },
  {
    key: "active",
    status: "active",
    label: "Publicaciones activas",
    icon: CheckCircle2,
    color:
      "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  {
    key: "low",
    status: "low",
    label: "Stock bajo",
    icon: TriangleAlert,
    color:
      "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  },
  {
    key: "out",
    status: "out",
    label: "Agotados",
    icon: PackageX,
    color: "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300",
  },
] as const;
const SURFACE =
  "rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900";
const BTN =
  "cursor-pointer rounded-xl hover:border-brand/30 hover:bg-brand-soft hover:text-brand-text disabled:cursor-not-allowed";

function InventoryCards({
  summary,
  status,
  fetching,
  onStatus,
}: {
  summary?: InventorySummary;
  status: InventoryStatus;
  fetching: boolean;
  onStatus: (status: InventoryStatus) => void;
}) {
  return (
    <section
      aria-label="Resumen de inventario"
      className="grid grid-cols-2 gap-3 xl:grid-cols-4"
    >
      {SUMMARY_ENTRIES.map((entry) => {
        const Icon = entry.icon;
        const selected = status === entry.status;
        return (
          <button
            key={entry.key}
            type="button"
            aria-pressed={selected}
            onClick={() => onStatus(selected ? "all" : entry.status)}
            className={cn(
              SURFACE,
              "group flex min-w-0 cursor-pointer flex-col gap-3 p-4 text-left transition-all hover:border-brand/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
              selected &&
                "border-brand/60 ring-1 ring-brand/20 dark:border-brand/60",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl",
                  entry.color,
                )}
              >
                <Icon className="size-5" />
              </div>
              <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-brand-text" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                {entry.label}
              </p>
              {fetching && !summary ? (
                <Skeleton className="h-8 w-12 rounded-lg" />
              ) : (
                <p className="text-2xl font-bold tabular-nums sm:text-3xl">
                  {summary?.[entry.key] ?? "—"}
                </p>
              )}
            </div>
            <p
              className={cn(
                "text-xs font-medium text-muted-foreground",
                selected && "text-brand-text",
              )}
            >
              {entry.status === "all"
                ? "Ver inventario"
                : selected
                  ? "Quitar filtro"
                  : "Ver productos"}
            </p>
          </button>
        );
      })}
    </section>
  );
}

function ProductInformation({ listing }: { listing: InventoryListing }) {
  const { product } = listing;
  const image = product.imageUrl ?? product.image;
  return (
    <div className="flex min-w-0 items-center gap-3">
      {image ? (
        <ProductImage
          image={image}
          name={getProductName(product)}
          className="h-16 w-16 shrink-0 rounded-xl [&_span]:hidden [&_svg]:size-6 [&_div]:size-auto"
          imageClassName="p-1"
        />
      ) : (
        <div className="flex size-16 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
          <Package className="size-7" />
        </div>
      )}
      <div className="min-w-0 space-y-1">
        <p className="wrap-anywhere text-sm font-semibold">
          {getProductName(product)}
        </p>
        <p className="wrap-anywhere text-xs text-muted-foreground">
          {[product.laboratory?.name, product.presentation]
            .filter(Boolean)
            .join(" · ") || "Sin información adicional"}
        </p>
        <p className="wrap-anywhere text-xs text-muted-foreground">
          {product.category?.name ?? "Sin categoría"}
          {product.barcode ? ` · ${product.barcode}` : ""}
        </p>
      </div>
    </div>
  );
}

function StockBadge({
  quantity,
  threshold,
}: {
  quantity: number;
  threshold: number;
}) {
  const out = quantity === 0;
  const low = !out && quantity <= threshold;
  return (
    <div className="space-y-1">
      <p className="font-semibold tabular-nums">
        {quantity}{" "}
        <span className="text-xs font-normal text-muted-foreground">u.</span>
      </p>
      <span
        className={cn(
          "inline-flex rounded-full px-2 py-0.5 text-xs font-medium",
          out
            ? "bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300"
            : low
              ? "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300"
              : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
        )}
      >
        {out ? "Agotado" : low ? "Stock bajo" : "Disponible"}
      </span>
    </div>
  );
}
function PublicationBadge({ active }: { active: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium",
        active
          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
          : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
      )}
    >
      <span className="size-1.5 rounded-full bg-current" />
      {active ? "Activo" : "Inactivo"}
    </span>
  );
}
function EditButton({
  listing,
  disabled,
  onEdit,
}: {
  listing: InventoryListing;
  disabled: boolean;
  onEdit: (listing: InventoryListing) => void;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={disabled}
      onClick={() => onEdit(listing)}
      className={cn(BTN, "gap-2")}
    >
      <Pencil className="size-4" /> Editar
    </Button>
  );
}
function InventoryTable({
  listings,
  threshold,
  fetching,
  onEdit,
  onStock,
  onImages,
}: {
  listings: InventoryListing[];
  threshold: number;
  fetching: boolean;
  onEdit: (listing: InventoryListing) => void;
  onStock: (listing: InventoryListing) => void;
  onImages: (listing: InventoryListing) => void;
}) {
  return (
    <>
      <div
        className={cn(
          SURFACE,
          "catalog-scrollbar hidden overflow-x-auto xl:block",
        )}
      >
        <table className="w-full min-w-[780px] text-left text-sm">
          <thead className="border-b border-border bg-slate-50/80 text-xs text-muted-foreground dark:bg-slate-800/50">
            <tr>
              <th scope="col" className="px-5 py-4 font-semibold">
                Producto
              </th>
              <th scope="col" className="px-4 py-4 font-semibold">
                Stock
              </th>
              <th scope="col" className="px-4 py-4 font-semibold">
                Precio estimado
              </th>
              <th scope="col" className="px-4 py-4 font-semibold">
                Publicación
              </th>
              <th scope="col" className="px-4 py-4 font-semibold">
                Actualización
              </th>
              <th scope="col" className="px-5 py-4 text-right font-semibold">
                Acciones
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {listings.map((listing) => (
              <tr
                key={listing.id}
                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
              >
                <td className="min-w-56 px-5 py-4">
                  <ProductInformation listing={listing} />
                </td>
                <td className="px-4 py-4">
                  <StockBadge
                    quantity={listing.quantity}
                    threshold={listing.lowStockThreshold ?? threshold}
                  />
                </td>
                <td className="whitespace-nowrap px-4 py-4 font-medium">
                  {formatOrderMoney(listing.price) ?? "A confirmar"}
                </td>
                <td className="px-4 py-4">
                  <PublicationBadge active={listing.active} />
                </td>
                <td className="px-4 py-4 text-xs text-muted-foreground">
                  {formatOrderDate(listing.updatedAt)}
                </td>
                <td className="px-5 py-4 text-right">
                  <div className="flex flex-wrap justify-end gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={fetching}
                      onClick={() => onStock(listing)}
                      className={cn(BTN, "gap-2")}
                    >
                      <Boxes className="size-4" /> Stock
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={fetching}
                      onClick={() => onImages(listing)}
                      className={cn(BTN, "gap-2")}
                    >
                      <ImagePlus className="size-4" /> Imágenes
                    </Button>
                    <EditButton
                      listing={listing}
                      disabled={fetching}
                      onEdit={onEdit}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:hidden">
        {listings.map((listing) => (
          <article
            key={listing.id}
            className={cn(SURFACE, "min-w-0 space-y-4 p-4")}
          >
            <ProductInformation listing={listing} />
            <div className="grid grid-cols-2 gap-3 border-y border-border/60 py-3">
              <div>
                <p className="mb-1 text-xs text-muted-foreground">
                  Stock disponible
                </p>
                <StockBadge
                  quantity={listing.quantity}
                  threshold={listing.lowStockThreshold ?? threshold}
                />
              </div>
              <div>
                <p className="mb-1 text-xs text-muted-foreground">
                  Precio estimado
                </p>
                <p className="wrap-anywhere text-sm font-semibold">
                  {formatOrderMoney(listing.price) ?? "A confirmar"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <PublicationBadge active={listing.active} />
              <div className="flex flex-wrap justify-end gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={fetching}
                  onClick={() => onStock(listing)}
                  className={cn(BTN, "gap-2")}
                >
                  <Boxes className="size-4" /> Stock
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={fetching}
                  onClick={() => onImages(listing)}
                  className={cn(BTN, "gap-2")}
                >
                  <ImagePlus className="size-4" /> Imágenes
                </Button>
                <EditButton
                  listing={listing}
                  disabled={fetching}
                  onEdit={onEdit}
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Actualizado: {formatOrderDate(listing.updatedAt)}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

function InventoryPagination({
  page,
  total,
  limit,
  fetching,
  onPage,
  onLimit,
}: {
  page: number;
  total: number;
  limit: number;
  fetching: boolean;
  onPage: (page: number) => void;
  onLimit: (limit: number) => void;
}) {
  const pages = Math.ceil(total / limit);
  if (!total) return null;

  return (
    <div
      className="@container min-w-0 gap-4 border-t border-border px-4 pt-4 sm:px-5"
      style={{
        display: "flex",
        flexDirection: "row",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2">
        <p className="text-sm text-muted-foreground">
          Mostrando{" "}
          <strong className="text-foreground">
            {(page - 1) * limit + 1}–{Math.min(page * limit, total)}
          </strong>{" "}
          de {total} productos
        </p>
        <OrdersSelect
          label="Mostrar"
          value={limit}
          options={PAGE_OPTIONS}
          onChange={onLimit}
          disabled={fetching}
        />
      </div>
      {pages > 1 && (
        <nav
          aria-label="Paginación de inventario"
          className="flex min-w-0 items-center justify-end gap-2"
          style={{ marginInlineStart: "auto", maxWidth: "100%", flexShrink: 0 }}
        >
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Página anterior"
            disabled={fetching || page <= 1}
            onClick={() => onPage(page - 1)}
            className={BTN}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <span className="whitespace-nowrap text-sm @min-[680px]:hidden">
            Página {page} de {pages}
          </span>
          <div className="hidden items-center gap-1.5 @min-[680px]:flex">
            {getOrderPaginationItems(page, pages).map((item) =>
              typeof item === "number" ? (
                <Button
                  key={item}
                  type="button"
                  size="icon"
                  variant={item === page ? "default" : "outline"}
                  disabled={fetching}
                  aria-current={item === page ? "page" : undefined}
                  aria-label={`Página ${item}`}
                  onClick={() => onPage(item)}
                  className={cn(
                    BTN,
                    item === page &&
                      "border-brand bg-brand text-brand-foreground hover:bg-brand-hover hover:text-brand-foreground",
                  )}
                >
                  {item}
                </Button>
              ) : (
                <span key={item} className="px-1 text-muted-foreground">
                  ...
                </span>
              ),
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Página siguiente"
            disabled={fetching || page >= pages}
            onClick={() => onPage(page + 1)}
            className={BTN}
          >
            <ChevronRight className="size-4" />
          </Button>
        </nav>
      )}
    </div>
  );
}

type Editor =
  | { kind: "add"; initialProduct?: InventoryProduct }
  | { kind: "edit"; listing: InventoryListing }
  | { kind: "stock"; listing: InventoryListing }
  | { kind: "images"; listing: InventoryListing };

export function InventoryContent({
  owner,
  onRequestProduct,
  initialProduct,
  onInitialProductConsumed,
}: {
  owner: InventoryOwner;
  onRequestProduct?: () => void;
  initialProduct?: InventoryProduct | null;
  onInitialProductConsumed?: () => void;
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<InventoryStatus>("all");
  const [sort, setSort] = useState<InventorySort>("recent");
  const [requestedPage, setRequestedPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [editor, setEditor] = useState<Editor | null>(() =>
    initialProduct ? { kind: "add", initialProduct } : null,
  );
  const [filtersOpen, setFiltersOpen] = useState(false);
  const busy = useRef(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const normalizedSearch = search.trim().slice(0, 120);
  const debouncedSearch = useDebounce(normalizedSearch, 350);
  const isDebouncing = normalizedSearch !== debouncedSearch;
  const query = useGetInventoryPageQuery(
    {
      ...owner,
      page: requestedPage,
      limit,
      search: debouncedSearch || undefined,
      status,
      sort,
    },
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  const data = query.currentData;
  const fetching = query.isFetching || isDebouncing;
  const hasFilters = Boolean(
    normalizedSearch || status !== "all" || sort !== "recent",
  );
  const page = data?.page ?? requestedPage;

  function changeStatus(value: InventoryStatus, clearSearch = false) {
    if (clearSearch) setSearch("");
    setStatus(value);
    setRequestedPage(1);
  }
  function resetFilters() {
    setSearch("");
    setStatus("all");
    setSort("recent");
    setRequestedPage(1);
  }
  function changePage(value: number) {
    setRequestedPage(value);
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  async function refresh() {
    await query.refetch().unwrap();
  }
  function closeEditor() {
    if (!busy.current) {
      setEditor(null);
      onInitialProductConsumed?.();
    }
  }

  return (
    <div className="min-w-0 space-y-5">
      <InventoryCards
        summary={data?.summary}
        status={status}
        fetching={fetching}
        onStatus={(value) => changeStatus(value, true)}
      />
      <div className={cn(SURFACE, "space-y-3 p-3 sm:p-4")}>
        <div className="mf-filter-bar mf-filter-row flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 basis-52">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              aria-label="Buscar productos"
              value={search}
              maxLength={120}
              onChange={(event) => {
                setSearch(event.target.value);
                setRequestedPage(1);
              }}
              placeholder="Buscar producto, laboratorio, categoría..."
              className="h-11 rounded-xl pl-10 pr-10"
            />
            {search && (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => {
                  setSearch("");
                  setRequestedPage(1);
                }}
                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((value) => !value)}
            className={cn(BTN, "h-11 gap-2 lg:hidden")}
          >
            <SlidersHorizontal className="size-4" /> Filtros{" "}
            {status !== "all" ? "(1)" : ""}
          </Button>
          <Button
            type="button"
            onClick={() => setEditor({ kind: "add" })}
            className="h-11 cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
          >
            <PackagePlus className="size-4" /> Agregar producto
          </Button>
        </div>
        <div
          className={cn(
            "mf-filter-bar mf-filter-row flex flex-wrap items-center gap-3 border-t border-border/60 pt-3",
            !filtersOpen && "hidden lg:flex",
          )}
        >
          <OrdersSelect
            label="Estado"
            value={status}
            options={STATUS_OPTIONS}
            onChange={changeStatus}
          />
          <OrdersSelect
            label="Ordenar"
            value={sort}
            options={SORT_OPTIONS}
            onChange={(value) => {
              setSort(value);
              setRequestedPage(1);
            }}
          />
          {hasFilters && (
            <ResetFiltersButton
              type="button"
              variant="ghost"
              size="sm"
              onClick={resetFilters}
              className="cursor-pointer gap-1.5 text-brand-text hover:bg-brand-soft hover:text-brand-text"
            >
              <X className="size-4" /> Limpiar filtros
            </ResetFiltersButton>
          )}
        </div>
      </div>
      <section
        ref={resultsRef}
        aria-busy={fetching}
        className="min-w-0 scroll-mt-24 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">Inventario de la farmacia</h2>
            <p className="text-sm text-muted-foreground">
              {fetching
                ? "Actualizando productos..."
                : data
                  ? `${data.total} ${data.total === 1 ? "producto" : "productos"}${hasFilters ? " encontrados" : " en el inventario"}`
                  : "Consultá tus publicaciones"}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            disabled={fetching}
            onClick={() => void refresh().catch(() => undefined)}
            className={cn(BTN, "gap-2")}
          >
            <RefreshCw className={cn("size-4", fetching && "animate-spin")} />{" "}
            Actualizar
          </Button>
        </div>
        {query.isError && !isDebouncing ? (
          <div
            role="alert"
            className={cn(
              SURFACE,
              "flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center",
            )}
          >
            <AlertCircle className="size-8 text-destructive" />
            <h3 className="font-semibold">
              No pudimos consultar el inventario
            </h3>
            <p className="text-sm text-muted-foreground">
              Intentá actualizar nuevamente.
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={() => void refresh().catch(() => undefined)}
              disabled={query.isFetching}
              className={BTN}
            >
              Reintentar
            </Button>
          </div>
        ) : isDebouncing || !data ? (
          <div className={cn(SURFACE, "space-y-4 p-4")} aria-busy="true">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="size-14 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/3" />
                </div>
                <Skeleton className="h-9 w-20" />
              </div>
            ))}
          </div>
        ) : data.listings.length === 0 ? (
          <div
            className={cn(
              SURFACE,
              "flex min-h-64 flex-col items-center justify-center gap-4 p-6 text-center",
            )}
          >
            <div className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand-text">
              <Package className="size-8" />
            </div>
            <h3 className="font-semibold">
              {hasFilters
                ? "No encontramos productos"
                : "Todavía no tenés productos"}
            </h3>
            <p className="max-w-sm text-sm text-muted-foreground">
              {hasFilters
                ? "Probá cambiar los filtros o la búsqueda."
                : "Agregá un producto del catálogo general para comenzar."}
            </p>
            <Button
              type="button"
              variant="outline"
              onClick={
                hasFilters ? resetFilters : () => setEditor({ kind: "add" })
              }
              className={BTN}
            >
              {hasFilters ? "Limpiar filtros" : "Agregar producto"}
            </Button>
          </div>
        ) : (
          <>
            <InventoryTable
              listings={data.listings}
              threshold={data.lowStockThreshold}
              fetching={fetching}
              onEdit={(listing) => setEditor({ kind: "edit", listing })}
              onStock={(listing) => setEditor({ kind: "stock", listing })}
              onImages={(listing) => setEditor({ kind: "images", listing })}
            />
            <InventoryPagination
              page={page}
              total={data.total}
              limit={data.limit}
              fetching={fetching}
              onPage={changePage}
              onLimit={(value) => {
                setLimit(value);
                changePage(1);
              }}
            />
          </>
        )}
        {data && (
          <p className="px-4 text-xs leading-relaxed text-muted-foreground sm:px-5">
            Stock bajo: de 1 al mínimo configurado en cada publicación. El
            resumen incluye todas las publicaciones de tu farmacia, incluso las
            inactivas. Los precios son estimados.
          </p>
        )}
      </section>
      <Dialog
        open={editor !== null}
        onOpenChange={(open) => {
          if (!open) closeEditor();
        }}
      >
        {editor?.kind === "images" ? (
          <ProductImageProposalDialog
            key={editor.listing.id}
            owner={owner}
            listing={editor.listing}
            onClose={closeEditor}
            onBusyChange={(value) => {
              busy.current = value;
            }}
          />
        ) : editor?.kind === "stock" ? (
          <StockChangeDialog
            key={editor.listing.id}
            owner={owner}
            listing={editor.listing}
            onClose={closeEditor}
            onSaved={refresh}
            onBusyChange={(value) => {
              busy.current = value;
            }}
          />
        ) : (
          editor && (
            <InventoryEditDialog
              key={editor.kind === "edit" ? editor.listing.id : "add"}
              owner={owner}
              listing={editor.kind === "edit" ? editor.listing : undefined}
              initialProduct={
                editor.kind === "add" ? editor.initialProduct : undefined
              }
              onClose={closeEditor}
              onRequestProduct={
                onRequestProduct
                  ? () => {
                      if (!busy.current) {
                        closeEditor();
                        onRequestProduct();
                      }
                    }
                  : undefined
              }
              onSaved={refresh}
              onBusyChange={(value) => {
                busy.current = value;
              }}
            />
          )
        )}
      </Dialog>
    </div>
  );
}
