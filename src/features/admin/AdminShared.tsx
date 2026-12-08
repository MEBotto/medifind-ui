import { useDebouncedSearch } from "@/hooks/useDebouncedSearch";
import { useState, type ReactNode } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ChevronDown,
  Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  useAdminPharmaciesQuery,
  useAdminPharmacyQuery,
  type AdminOwner,
} from "./adminApi";
export const control =
  "h-10 rounded-xl border border-border bg-background px-3 text-sm placeholder:text-slate-400! dark:placeholder:text-slate-500!";
export const outline =
  "cursor-pointer gap-2 rounded-xl hover:bg-brand-soft hover:text-brand-text";
export const primary =
  "cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover";
export const panel =
  "rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6";
export function AdminHeading({
  label,
  title,
  description,
  action,
}: {
  label: string;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-sky-200 bg-linear-to-br from-sky-50 via-sky-100 to-cyan-100 p-5 sm:p-8 dark:border-sky-900 dark:from-slate-900 dark:via-sky-950 dark:to-cyan-950/60">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-700/20"
      />
      <div className="relative flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-2">
          <span className="rounded-full border border-brand/20 bg-background/70 px-3 py-1 text-xs font-semibold text-brand-text">
            {label}
          </span>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            {title}
          </h1>
          <p className="max-w-xl text-sm text-muted-foreground">
            {description}
          </p>
        </div>
        {action}
      </div>
    </section>
  );
}
export function QueryError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className={cn(panel, "text-center")}>
      <p>No pudimos cargar la información.</p>
      <Button variant="outline" className={cn(outline, "mt-3")} onClick={retry}>
        <RefreshCw className="size-4" /> Reintentar
      </Button>
    </div>
  );
}
export function Pager({
  page,
  totalPages,
  total,
  limit,
  onPage,
  onLimit,
}: {
  page: number;
  totalPages: number;
  total: number;
  limit: number;
  onPage: (page: number) => void;
  onLimit: (limit: number) => void;
}) {
  const max = Math.max(1, totalPages);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4 text-sm">
      <label className="flex items-center gap-2 text-muted-foreground">
        Filas{" "}
        <select
          className={cn(control, "cursor-pointer")}
          value={limit}
          onChange={(e) => onLimit(Number(e.target.value))}
        >
          {[5, 10, 20, 50].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
        <span>
          {total
            ? `${(page - 1) * limit + 1}–${Math.min(page * limit, total)} de ${total}`
            : "0 resultados"}
        </span>
      </label>
      <div className="flex items-center gap-1">
        <Button
          aria-label="Página anterior"
          variant="outline"
          size="icon"
          className={outline}
          disabled={page <= 1}
          onClick={() => onPage(page - 1)}
        >
          <ChevronLeft />
        </Button>
        {Array.from(
          { length: Math.min(5, max) },
          (_, i) => Math.max(1, Math.min(page - 2, max - 4)) + i,
        ).map((p) => (
          <Button
            key={p}
            aria-current={p === page ? "page" : undefined}
            variant={p === page ? "default" : "outline"}
            className={p === page ? primary : outline}
            size="icon"
            onClick={() => onPage(p)}
          >
            {p}
          </Button>
        ))}
        <Button
          aria-label="Página siguiente"
          variant="outline"
          size="icon"
          className={outline}
          disabled={page >= max}
          onClick={() => onPage(page + 1)}
        >
          <ChevronRight />
        </Button>
      </div>
    </div>
  );
}
export function PharmacyPicker({
  owner,
  value,
  onChange,
  disabled = false,
}: {
  owner: AdminOwner;
  value: string;
  onChange: (id: string) => void;
  disabled?: boolean;
}) {
  const { search, setSearch, term, page, setPage, reset } =
    useDebouncedSearch();
  const [open, setOpen] = useState(false);
  const list = useAdminPharmaciesQuery(
    open && !disabled
      ? { owner, page, limit: 10, ...(term ? { search: term } : {}) }
      : skipToken,
  );
  const selected = useAdminPharmacyQuery(
    value ? { owner, id: value } : skipToken,
  );
  return (
    <div className="space-y-2 rounded-xl border border-border p-3">
      <div className="flex items-center gap-2 text-sm font-medium">
        <Building2 className="size-4 text-brand-text" /> Farmacia asignada *
      </div>
      <Button
        type="button"
        variant="outline"
        className="w-full justify-between"
        disabled={disabled}
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          reset();
        }}
      >
        <span className="truncate">
          {value
            ? (selected.currentData?.name ?? "Cargando farmacia…")
            : "Seleccionar farmacia"}
        </span>
        <ChevronDown className="size-4" />
      </Button>
      {open && !disabled && (
        <div className="space-y-2">
          {value && (
            <div className="flex items-center justify-between gap-2 rounded-lg bg-brand-soft p-2 text-sm text-brand-text">
              <span className="min-w-0 break-all">
                {selected.currentData?.name ??
                  (selected.isError
                    ? "Farmacia no disponible"
                    : "Cargando farmacia…")}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled}
                className={outline}
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                Quitar
              </Button>
            </div>
          )}
          <div className="flex gap-2">
            <Input
              aria-label="Buscar farmacia"
              value={search}
              disabled={disabled}
              className={control}
              placeholder="Ej. Farmacia Central…"
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") e.preventDefault();
                if (e.key === "Escape") {
                  e.stopPropagation();
                  setOpen(false);
                }
              }}
            />
          </div>
          {list.isError ? (
            <p role="alert" className="text-xs text-red-500">
              No se pudo cargar la lista de farmacias.
            </p>
          ) : list.isFetching ? (
            <p className="text-xs text-muted-foreground">Cargando…</p>
          ) : (
            <div className="max-h-40 space-y-1 overflow-auto catalog-scrollbar">
              {list.currentData?.data.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={value === p.id}
                  className={cn(
                    "w-full cursor-pointer rounded-lg p-2 text-left text-sm hover:bg-brand-soft hover:text-brand-text",
                    value === p.id && "bg-brand-soft text-brand-text",
                  )}
                  onClick={() => {
                    onChange(p.id);
                    setOpen(false);
                    reset();
                  }}
                >
                  <span className="block font-medium">
                    {p.name ?? "Farmacia"}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {p.adress ?? "Sin dirección"}
                  </span>
                </button>
              ))}
              {!list.currentData?.data.length && (
                <p className="text-xs text-muted-foreground">Sin resultados.</p>
              )}
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              Página {page} de {Math.max(1, list.currentData?.totalPages ?? 1)}
            </span>
            <div className="flex gap-1">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className={outline}
                disabled={disabled || page <= 1}
                aria-label="Anterior"
                onClick={() => setPage(page - 1)}
              >
                <ChevronLeft />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                className={outline}
                disabled={
                  disabled || page >= (list.currentData?.totalPages ?? 1)
                }
                aria-label="Siguiente"
                onClick={() => setPage(page + 1)}
              >
                <ChevronRight />
              </Button>
            </div>
          </div>
        </div>
      )}{" "}
    </div>
  );
}
