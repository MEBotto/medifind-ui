import {
  FilterBar,
  FilterField,
  ResetFiltersButton,
} from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Image,
  Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useDebouncedSearch } from "@/hooks/useDebouncedSearch";
import {
  AdminHeading,
  Pager,
  QueryError,
  control,
  outline,
  panel,
  primary,
} from "@/features/admin/AdminShared";
import type { AdminOwner } from "@/features/admin/adminApi";
import {
  useAdminCatalogProductsQuery,
  type CatalogProduct,
  type CatalogReference,
} from "@/features/admin/catalog/adminCatalogApi";
import { ReferencePicker } from "@/features/admin/catalog/ReferencePicker";
import { CatalogThumbnail } from "@/features/admin/catalog/CatalogThumbnail";
import { ProductDialog } from "@/features/admin/catalog/CatalogDialogs";
import { ProductGalleryDialog } from "@/features/admin/catalog/ProductGalleryDialog";

export default function AdminCatalogProductsPage() {
  const owner = useOutletContext<AdminOwner>();
  const { search, setSearch, term, page, setPage, reset } =
    useDebouncedSearch();
  const [limit, setLimit] = useState(10);
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [category, setCategory] = useState<CatalogReference | null>(null);
  const [laboratory, setLaboratory] = useState<CatalogReference | null>(null);
  const [mode, setMode] = useState<{ product?: CatalogProduct } | null>(null);
  const [gallery, setGallery] = useState<CatalogProduct | null>(null);
  const query = useAdminCatalogProductsQuery(
    {
      owner,
      page,
      limit,
      order,
      ...(term ? { search: term } : {}),
      ...(category ? { categoryId: category.id } : {}),
      ...(laboratory ? { laboratoryId: laboratory.id } : {}),
    },
    { refetchOnMountOrArgChange: true },
  );
  const data = query.currentData ?? query.data;
  return (
    <div className="mx-auto max-w-450 space-y-5">
      <AdminHeading
        label="ADMINISTRACIÓN · CATÁLOGO"
        title="Catálogo de productos"
        description="Administrá los datos centrales de medicamentos y productos. Cada farmacia mantiene su stock y sus precios estimados."
        action={
          <Button className={primary} onClick={() => setMode({})}>
            <Plus className="size-4" /> Nuevo producto
          </Button>
        }
      />
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            label: "Resultados de la búsqueda",
            value: data?.pagination.total,
            icon: Package,
          },
          {
            label: "Con imagen en esta página",
            value: data?.data.filter((p) => p.imageUrl).length,
            icon: Image,
          },
          {
            label: "Con farmacias en esta página",
            value: data?.data.filter((p) => p.pharmacyCount > 0).length,
            icon: Store,
          },
        ].map(({ label, value, icon: Icon }) => (
          <div className={cn(panel, "flex items-center gap-3")} key={label}>
            <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-text">
              <Icon className="size-6" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="text-2xl font-bold tabular-nums">
                {query.isFetching ? "…" : (value ?? "—")}
              </p>
            </div>
          </div>
        ))}
      </div>
      <section className={panel}>
        <FilterBar className="mf-filter-bar mf-filter-row grid items-start gap-3 md:grid-cols-2 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto]">
          <FilterField className="space-y-2 text-sm font-medium">
            Buscar producto
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                className={cn(control, "pl-9")}
                maxLength={120}
                value={search}
                placeholder="Nombre, código, presentación…"
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </FilterField>
          <ReferencePicker
            owner={owner}
            kind="categories"
            value={category}
            onChange={(value) => {
              setCategory(value);
              setPage(1);
            }}
          />
          <ReferencePicker
            owner={owner}
            kind="laboratories"
            value={laboratory}
            onChange={(value) => {
              setLaboratory(value);
              setPage(1);
            }}
          />
          <ResetFiltersButton
            type="button"
            variant="outline"
            className={cn(outline, "mt-6")}
            onClick={() => {
              reset();
              setCategory(null);
              setLaboratory(null);
              setOrder("ASC");
            }}
          >
            <RotateCcw className="size-4" /> Restablecer filtros
          </ResetFiltersButton>
        </FilterBar>
      </section>
      {query.isError ? (
        <QueryError retry={() => void query.refetch()} />
      ) : !data ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <section className={cn(panel, "space-y-4")}>
          <div className="flex flex-wrap items-center gap-2">
            <Package className="size-5 text-brand-text" />
            <h2 className="font-semibold">Productos</h2>
            <span className="text-xs text-muted-foreground" role="status">
              {query.isFetching
                ? "Actualizando…"
                : `${data.pagination.total} resultados`}
            </span>
            <label className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">
              Orden
              <select
                className={control}
                value={order}
                onChange={(e) => {
                  setOrder(e.target.value as typeof order);
                  setPage(1);
                }}
              >
                <option value="ASC">Nombre A–Z</option>
                <option value="DESC">Nombre Z–A</option>
              </select>
            </label>
          </div>
          <div
            inert={query.isFetching}
            aria-busy={query.isFetching}
            className="overflow-x-auto catalog-scrollbar"
          >
            <table className="w-full min-w-[780px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  {[
                    "Producto",
                    "Categoría",
                    "Laboratorio",
                    "Farmacias",
                    "Acciones",
                  ].map((label) => (
                    <th
                      key={label}
                      className={cn(
                        "p-3 font-medium",
                        label === "Acciones" &&
                          "w-px whitespace-nowrap text-right",
                      )}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.data.map((product) => (
                  <tr
                    key={product.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/40"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <CatalogThumbnail path={product.imageUrl} />
                        <div className="min-w-0">
                          <p className="font-semibold">{product.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {[
                              product.dose != null
                                ? `${product.dose} ${product.unit ?? ""}`.trim()
                                : null,
                              product.presentation,
                            ]
                              .filter(Boolean)
                              .join(" · ") || "Sin presentación"}
                          </p>
                          {product.barcode && (
                            <p className="text-xs text-muted-foreground">
                              Código: {product.barcode}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">{product.category?.name ?? "—"}</td>
                    <td className="p-3">{product.laboratory?.name ?? "—"}</td>
                    <td className="p-3 tabular-nums">
                      {product.pharmacyCount}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex flex-nowrap justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className={outline}
                          onClick={() => setGallery(product)}
                        >
                          <Image className="size-4" /> Imágenes
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className={outline}
                          onClick={() => setMode({ product })}
                        >
                          <Pencil className="size-4" /> Editar
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.data.length && (
              <p className="py-12 text-center text-sm text-muted-foreground">
                No encontramos productos con estos filtros.
              </p>
            )}
          </div>
          <Pager
            page={data.pagination.page}
            totalPages={data.pagination.pages}
            total={data.pagination.total}
            limit={limit}
            onPage={setPage}
            onLimit={(value) => {
              setLimit(value);
              setPage(1);
            }}
          />
        </section>
      )}
      {mode && (
        <ProductDialog
          key={mode.product?.id ?? "create"}
          owner={owner}
          product={mode.product}
          close={() => setMode(null)}
          onCreated={(created) => {
            setMode(null);
            setGallery(created);
          }}
        />
      )}
      {gallery && (
        <ProductGalleryDialog
          key={gallery.id}
          owner={owner}
          product={gallery}
          close={() => setGallery(null)}
        />
      )}
    </div>
  );
}
