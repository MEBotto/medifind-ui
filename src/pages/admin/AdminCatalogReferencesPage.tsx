import { FilterBar, FilterField, ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  FlaskConical,
  Tags,
  Pencil,
  Plus,
  RotateCcw,
  Search,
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
  useAdminCatalogReferencesQuery,
  type CatalogReference,
  type ReferenceKind,
} from "@/features/admin/catalog/adminCatalogApi";
import { ReferenceDialog } from "@/features/admin/catalog/CatalogDialogs";

export default function AdminCatalogReferencesPage({
  kind,
}: {
  kind: ReferenceKind;
}) {
  const owner = useOutletContext<AdminOwner>();
  const categories = kind === "categories";
  const title = categories ? "Categorías" : "Laboratorios";
  const Icon = categories ? Tags : FlaskConical;
  const { search, setSearch, term, page, setPage, reset } =
    useDebouncedSearch();
  const [limit, setLimit] = useState(10);
  const [order, setOrder] = useState<"ASC" | "DESC">("ASC");
  const [mode, setMode] = useState<{ reference?: CatalogReference } | null>(
    null,
  );
  const query = useAdminCatalogReferencesQuery(
    { owner, kind, page, limit, order, ...(term ? { search: term } : {}) },
    { refetchOnMountOrArgChange: true },
  );
  const data = query.currentData ?? query.data;
  return (
    <div className="mx-auto max-w-450 space-y-5">
      <AdminHeading
        label="ADMINISTRACIÓN · CATÁLOGO"
        title={title}
        description={
          categories
            ? "Organizá los productos con categorías comunes a todas las farmacias."
            : "Gestioná los laboratorios vinculados a los productos del catálogo."
        }
        action={
          <Button className={primary} onClick={() => setMode({})}>
            <Plus className="size-4" />
            {categories ? "Nueva categoría" : "Nuevo laboratorio"}
          </Button>
        }
      />
      <section className={panel}>
        <FilterBar className="mf-filter-bar mf-filter-row flex flex-wrap items-end gap-3">
          <FilterField className="min-w-0 flex-1 basis-56 space-y-1 text-sm font-medium">
            Buscar
            <div className="relative">
              <Search className="absolute left-3 top-3 size-4 text-muted-foreground" />
              <Input
                className={cn(control, "pl-9")}
                maxLength={120}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nombre…"
              />
            </div>
          </FilterField>
          <FilterField className="space-y-1 text-sm font-medium">
            Orden
            <select
              className={cn(control, "block")}
              value={order}
              onChange={(e) => {
                setOrder(e.target.value as typeof order);
                setPage(1);
              }}
            >
              <option value="ASC">Nombre A–Z</option>
              <option value="DESC">Nombre Z–A</option>
            </select>
          </FilterField>
          <ResetFiltersButton
            type="button"
            variant="outline"
            className={outline}
            onClick={() => {
              reset();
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
          <div className="flex items-center gap-2">
            <Icon className="size-5 text-brand-text" />
            <h2 className="font-semibold">{title}</h2>
            <span
              className="ml-auto text-xs text-muted-foreground"
              role="status"
            >
              {query.isFetching
                ? "Actualizando…"
                : `${data.pagination.total} resultados`}
            </span>
          </div>
          <div
            inert={query.isFetching}
            aria-busy={query.isFetching}
            className="overflow-x-auto"
          >
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  <th className="p-3 font-medium">Nombre</th>
                  <th className="w-px whitespace-nowrap p-3 text-right font-medium">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((reference) => (
                  <tr
                    key={reference.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/40"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-text">
                          <Icon className="size-5" />
                        </span>
                        <span className="font-medium">
                          {reference.name ?? "Sin nombre"}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={outline}
                        onClick={() => setMode({ reference })}
                      >
                        <Pencil className="size-4" /> Editar
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.data.length && (
              <p className="py-12 text-center text-sm text-muted-foreground">
                Sin resultados.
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
        <ReferenceDialog
          key={mode.reference?.id ?? "create"}
          owner={owner}
          kind={kind}
          reference={mode.reference}
          close={() => setMode(null)}
        />
      )}
    </div>
  );
}
