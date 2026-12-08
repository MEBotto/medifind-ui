import { useId, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { control, outline, primary } from "@/features/admin/AdminShared";
import type { AdminOwner } from "@/features/admin/adminApi";
import { cn } from "@/lib/utils";
import { CatalogThumbnail } from "./CatalogThumbnail";
import { ReferencePicker } from "./ReferencePicker";
import {
  useAdminCatalogSaveProductMutation,
  useAdminCatalogSaveReferenceMutation,
  type CatalogProduct,
  type CatalogReference,
  type ReferenceKind,
} from "./adminCatalogApi";
import {
  catalogError,
  catalogUnits,
  productDraft,
  productBody,
  changedProduct,
} from "./catalogForm";

export function ProductDialog({
  owner,
  product,
  close,
  onCreated,
}: {
  owner: AdminOwner;
  product?: CatalogProduct;
  close: () => void;
  onCreated?: (product: CatalogProduct) => void;
}) {
  const [draft, setDraft] = useState(() => productDraft(product));
  const [category, setCategory] = useState(product?.category ?? null);
  const [laboratory, setLaboratory] = useState(product?.laboratory ?? null);
  const [error, setError] = useState("");
  const [save, state] = useAdminCatalogSaveProductMutation();
  const prefix = useId();
  const update = (key: keyof typeof draft, value: string) =>
    setDraft((previous) => ({ ...previous, [key]: value }));
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.isLoading) return;
    setError("");
    let body;
    try {
      body = productBody(draft, category?.id ?? null, laboratory?.id ?? null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Datos inválidos.");
      return;
    }
    const payload = product
      ? changedProduct(
          {
            name: product.name,
            description: product.description,
            barcode: product.barcode,
            presentation: product.presentation,
            dose: product.dose,
            unit: product.unit,
            categoryId: product.category?.id ?? null,
            laboratoryId: product.laboratory?.id ?? null,
          },
          body,
        )
      : body;
    if (!Object.keys(payload).length) {
      close();
      return;
    }
    try {
      const saved = await save({
        owner,
        id: product?.id,
        body: payload,
      }).unwrap();
      toast.success(product ? "Producto actualizado" : "Producto creado");
      if (!product && onCreated) onCreated(saved);
      else close();
    } catch (e) {
      setError(catalogError(e));
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !state.isLoading) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {product ? "Editar producto" : "Nuevo producto"}
          </DialogTitle>
          <DialogDescription>
            Datos del catálogo maestro. El stock y el precio estimado se
            administran desde cada farmacia.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          {product?.imageUrl && (
            <div className="flex items-center gap-3 rounded-xl border border-border p-2">
              <CatalogThumbnail path={product.imageUrl} className="size-16" />
              <span className="text-xs text-muted-foreground">
                Imagen actual. Para modificarla, utilizá la acción Imágenes del
                listado.
              </span>
            </div>
          )}
          <div className="space-y-1">
            <label htmlFor={`${prefix}-name`} className="text-sm font-medium">
              Nombre *
            </label>
            <Input
              id={`${prefix}-name`}
              className={control}
              required
              minLength={2}
              maxLength={255}
              value={draft.name}
              disabled={state.isLoading}
              onChange={(e) => update("name", e.target.value)}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label
                htmlFor={`${prefix}-barcode`}
                className="text-sm font-medium"
              >
                Código de barras
              </label>
              <Input
                id={`${prefix}-barcode`}
                className={control}
                maxLength={100}
                value={draft.barcode}
                disabled={state.isLoading}
                onChange={(e) => update("barcode", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label
                htmlFor={`${prefix}-presentation`}
                className="text-sm font-medium"
              >
                Presentación
              </label>
              <Input
                id={`${prefix}-presentation`}
                className={control}
                placeholder="Ej. 20 comprimidos"
                maxLength={100}
                value={draft.presentation}
                disabled={state.isLoading}
                onChange={(e) => update("presentation", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${prefix}-dose`} className="text-sm font-medium">
                Dosis
              </label>
              <Input
                id={`${prefix}-dose`}
                className={control}
                type="number"
                min={0}
                max={2147483647}
                step={1}
                value={draft.dose}
                disabled={state.isLoading}
                onChange={(e) => update("dose", e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <label htmlFor={`${prefix}-unit`} className="text-sm font-medium">
                Unidad
              </label>
              <select
                id={`${prefix}-unit`}
                className={cn(control, "w-full")}
                value={draft.unit}
                disabled={state.isLoading}
                onChange={(e) => update("unit", e.target.value)}
              >
                <option value="">Sin unidad</option>
                {catalogUnits.map((unit) => (
                  <option key={unit}>{unit}</option>
                ))}
              </select>
            </div>
            <ReferencePicker
              owner={owner}
              kind="categories"
              value={category}
              onChange={setCategory}
              disabled={state.isLoading}
            />
            <ReferencePicker
              owner={owner}
              kind="laboratories"
              value={laboratory}
              onChange={setLaboratory}
              disabled={state.isLoading}
            />
          </div>
          <div className="space-y-1">
            <label
              htmlFor={`${prefix}-description`}
              className="text-sm font-medium"
            >
              Descripción
            </label>
            <textarea
              id={`${prefix}-description`}
              className={cn(control, "min-h-24 w-full py-2")}
              maxLength={2000}
              value={draft.description}
              disabled={state.isLoading}
              onChange={(e) => update("description", e.target.value)}
            />
          </div>
          {error && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive"
            >
              {error}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className={outline}
              disabled={state.isLoading}
              onClick={close}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className={primary}
              disabled={state.isLoading}
            >
              {state.isLoading ? "Guardando…" : "Guardar producto"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ReferenceDialog({
  owner,
  kind,
  reference,
  close,
}: {
  owner: AdminOwner;
  kind: ReferenceKind;
  reference?: CatalogReference;
  close: () => void;
}) {
  const label = kind === "categories" ? "categoría" : "laboratorio";
  const [name, setName] = useState(reference?.name ?? "");
  const [error, setError] = useState("");
  const [save, state] = useAdminCatalogSaveReferenceMutation();
  const id = useId();
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state.isLoading) return;
    const cleaned = name.trim().normalize("NFC").replace(/\s+/gu, " ");
    if (cleaned.length < 2 || cleaned.length > 255) {
      setError("Ingresá un nombre de entre 2 y 255 caracteres.");
      return;
    }
    if (cleaned === reference?.name) {
      close();
      return;
    }
    setError("");
    try {
      await save({ owner, kind, id: reference?.id, name: cleaned }).unwrap();
      toast.success("Referencia guardada");
      close();
    } catch (e) {
      setError(catalogError(e));
    }
  }
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !state.isLoading) close();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {reference ? "Editar" : "Crear"} {label}
          </DialogTitle>
          <DialogDescription>
            El nombre se utilizará en todos los productos asociados.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <label htmlFor={id} className="text-sm font-medium">
            Nombre *
          </label>
          <Input
            id={id}
            className={control}
            required
            minLength={2}
            maxLength={255}
            disabled={state.isLoading}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className={outline}
              disabled={state.isLoading}
              onClick={close}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className={primary}
              disabled={state.isLoading}
            >
              {state.isLoading ? "Guardando…" : "Guardar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
