import { useId, useRef, useState, type FormEvent } from "react";
import {
  PackagePlus,
  Pencil,
  Info,
  AlertCircle,
  LoaderCircle,
  Save,
} from "lucide-react";
import { toast } from "sonner";
import { store } from "@/app/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  useCreateInventoryListingMutation,
  useEditInventoryListingMutation,
  type InventoryListing,
  type InventoryOwner,
  type InventoryProduct,
  type InventoryUpdate,
} from "../inventoryApi";
import {
  InventoryProductSelect,
  InventoryProductPreview,
} from "./InventoryProductSelect";

interface Props {
  owner: InventoryOwner;
  listing?: InventoryListing;
  initialProduct?: InventoryProduct;
  onClose: () => void;
  onRequestProduct?: () => void;
  onSaved: () => Promise<void>;
  onBusyChange: (busy: boolean) => void;
}
const MAX_QUANTITY = 2147483647;

// Preserve exact decimal strings without floating-point rounding.
function normalizePrice(value: string) {
  const normalized = value.trim().replace(",", ".");
  if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(normalized)) return null;
  const [integer, decimal = ""] = normalized.split(".");
  return `${integer}.${decimal.padEnd(2, "0")}`;
}

function getErrorMessage(error: unknown, editing: boolean) {
  if (typeof error === "object" && error !== null && "status" in error) {
    if (error.status === 409)
      return editing
        ? "El stock cambió mientras estabas editando. Cerrá el formulario y volvé a abrirlo con los datos actualizados."
        : "Este producto ya está asociado a tu farmacia o se produjo un conflicto al agregarlo. Consultá tu inventario.";
    if (error.status === 400)
      return "Revisá el precio, la cantidad y los datos ingresados.";
    if (error.status === 401 || error.status === 403)
      return "No tenés permisos para realizar esta operación.";
    if (error.status === 404)
      return "El producto o la publicación ya no está disponible.";
    if (
      error.status === "FETCH_ERROR" ||
      error.status === "TIMEOUT_ERROR" ||
      error.status === "PARSING_ERROR" ||
      (typeof error.status === "number" && error.status >= 500)
    )
      return "No pudimos confirmar la operación. Actualizá el inventario antes de volver a intentarlo.";
  }
  return "No pudimos guardar la publicación. Intentá nuevamente.";
}

export function InventoryEditDialog({
  owner,
  listing,
  initialProduct,
  onClose,
  onRequestProduct,
  onSaved,
  onBusyChange,
}: Props) {
  const editing = Boolean(listing);
  const [product, setProduct] = useState<InventoryProduct | null>(
    listing?.product ?? initialProduct ?? null,
  );
  const [quantity, setQuantity] = useState(String(listing?.quantity ?? 0));
  const [threshold, setThreshold] = useState(
    String(listing?.lowStockThreshold ?? 5),
  );
  const thresholdId = useId();
  const validThreshold =
    /^\d+$/.test(threshold) && Number(threshold) <= MAX_QUANTITY;
  const [attempted, setAttempted] = useState(false);
  const [price, setPrice] = useState(listing?.price ?? "");
  const [unknownPrice, setUnknownPrice] = useState(listing?.price == null);
  const [active, setActive] = useState(listing?.active ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [requiresRefresh, setRequiresRefresh] = useState(false);
  const pending = useRef(false);
  const quantityId = useId();
  const priceId = useId();
  const unknownId = useId();
  const activeId = useId();
  const [createListing] = useCreateInventoryListingMutation();
  const [editListing] = useEditInventoryListingMutation();
  const numericQuantity = Number(quantity);
  const validQuantity =
    /^\d+$/.test(quantity) &&
    Number.isSafeInteger(numericQuantity) &&
    numericQuantity >= 0 &&
    numericQuantity <= MAX_QUANTITY;
  const normalizedPrice = unknownPrice ? null : normalizePrice(price);
  const validPrice = unknownPrice || normalizedPrice !== null;
  const validForm =
    Boolean(product) && validQuantity && validPrice && validThreshold;
  const HeaderIcon = editing ? Pencil : PackagePlus;
  const disabled = busy || requiresRefresh;

  function isCurrentSession() {
    const auth = store.getState().auth;
    return (
      auth.generation === owner.generation &&
      auth.session?.user.id === owner.userId &&
      auth.session?.user.role === "PHARMACIST"
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAttempted(true);
    if (
      pending.current ||
      requiresRefresh ||
      !validForm ||
      !product ||
      !isCurrentSession()
    )
      return;
    pending.current = true;
    onBusyChange(true);
    setBusy(true);
    setError("");
    let shouldClose = false;
    try {
      if (listing) {
        // Use the original snapshot, not a moving live value.
        // Only send stock when the user actually changed it.
        const body: InventoryUpdate = {};
        if (normalizedPrice !== listing.price) body.price = normalizedPrice;
        if (Number(threshold) !== listing.lowStockThreshold)
          body.lowStockThreshold = Number(threshold);
        if (active !== listing.active) body.active = active;
        if (Object.keys(body).length === 0) {
          shouldClose = true;
          return;
        }
        await editListing({ ...owner, id: listing.id, body }).unwrap();
      } else {
        await createListing({
          ...owner,
          body: {
            productId: product.id,
            quantity: numericQuantity,
            price: normalizedPrice,
            active,
            lowStockThreshold: Number(threshold),
          },
        }).unwrap();
      }
      if (!isCurrentSession()) return;
      toast.success(
        editing
          ? "Publicación actualizada correctamente."
          : "Producto agregado a tu inventario.",
      );
      try {
        await onSaved();
      } catch {
        if (isCurrentSession())
          toast.warning(
            "Los cambios se guardaron, pero no pudimos actualizar el inventario.",
          );
      }
      shouldClose = true;
    } catch (requestError) {
      if (!isCurrentSession()) return;
      setError(getErrorMessage(requestError, editing));
      if (
        typeof requestError === "object" &&
        requestError !== null &&
        "status" in requestError &&
        (requestError.status === 409 ||
          requestError.status === "FETCH_ERROR" ||
          requestError.status === "TIMEOUT_ERROR" ||
          requestError.status === "PARSING_ERROR" ||
          (typeof requestError.status === "number" &&
            requestError.status >= 500))
      ) {
        setRequiresRefresh(true);
        await onSaved().catch(() => undefined);
      }
    } finally {
      pending.current = false;
      setBusy(false);
      onBusyChange(false);
      if (shouldClose && isCurrentSession()) onClose();
    }
  }

  return (
    <DialogContent
      showCloseButton={!busy}
      onEscapeKeyDown={(event) => {
        if (pending.current) event.preventDefault();
      }}
      onInteractOutside={(event) => {
        if (pending.current) event.preventDefault();
      }}
      style={{
        width: "calc(100% - 2rem)",
        maxWidth: "36rem",
        maxHeight: "calc(100dvh - 2rem)",
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
      className="flex min-h-0 min-w-0 max-w-xl sm:max-w-xl flex-col gap-0 overflow-hidden rounded-2xl border-slate-200 bg-white p-0 shadow-xl **:data-[slot=dialog-close]:cursor-pointer dark:border-slate-800 dark:bg-slate-900"
    >
      <DialogHeader
        className="shrink-0 border-b border-border/60 p-4 pr-12 text-left sm:p-5 sm:pr-12"
        style={{ flexShrink: 0, minWidth: 0 }}
      >
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-text">
            <HeaderIcon className="size-6" />
          </div>
          <div className="min-w-0 space-y-1">
            <DialogTitle className="text-xl">
              {editing ? "Editar publicación" : "Agregar producto"}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? "Actualizá las condiciones de tu farmacia."
                : "Incorporá un producto existente del catálogo general."}
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <form
        onSubmit={(event) => void handleSubmit(event)}
        className="flex min-h-0 min-w-0 flex-1 flex-col"
        style={{
          display: "flex",
          flexDirection: "column",
          flex: "1 1 auto",
          minHeight: 0,
          minWidth: 0,
          width: "100%",
        }}
        noValidate
      >
        <div
          className="catalog-scrollbar min-h-0 min-w-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto overscroll-contain p-4 sm:p-5"
          style={{
            minHeight: 0,
            minWidth: 0,
            flex: "1 1 auto",
            overflowX: "hidden",
            overflowY: "auto",
          }}
        >
          {listing ? (
            <InventoryProductPreview product={listing.product} />
          ) : (
            <InventoryProductSelect
              owner={owner}
              value={product}
              disabled={disabled}
              onChange={setProduct}
            />
          )}
          {!listing && !product && onRequestProduct && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              ¿No encontrás el producto?{" "}
              <button
                type="button"
                disabled={disabled}
                onClick={onRequestProduct}
                className="cursor-pointer font-medium text-brand-text hover:underline disabled:cursor-not-allowed"
              >
                Solicitar alta de producto
              </button>
            </div>
          )}
          <div className="min-w-0 space-y-3 border-t border-border/60 pt-4">
            <h3 className="text-sm font-semibold">
              Configuración de la publicación
            </h3>
            <div
              className="grid min-w-0 gap-3"
              style={{
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(min(100%, 13rem), 1fr))",
              }}
            >
              <div className="min-w-0 space-y-2">
                <label htmlFor={quantityId} className="text-sm font-medium">
                  Stock disponible <span className="text-destructive">*</span>
                </label>
                <Input
                  id={quantityId}
                  inputMode="numeric"
                  value={quantity}
                  maxLength={10}
                  disabled={disabled || editing}
                  aria-invalid={!validQuantity}
                  onChange={(event) => setQuantity(event.target.value)}
                  className="h-11 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 aria-invalid:border-red-500"
                />
                {!validQuantity && (
                  <p className="text-xs text-destructive">
                    Ingresá una cantidad entera entre 0 y {MAX_QUANTITY}.
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  {editing
                    ? "Para cambiar la cantidad, utilizá Gestionar stock."
                    : "Unidades disponibles para nuevas reservas."}
                </p>
              </div>
              <div className="min-w-0 space-y-2">
                <label htmlFor={priceId} className="text-sm font-medium">
                  Precio estimado (ARS)
                </label>
                <Input
                  id={priceId}
                  inputMode="decimal"
                  value={price}
                  maxLength={13}
                  placeholder="Ej. 8500,00..."
                  disabled={disabled || unknownPrice}
                  aria-invalid={!validPrice}
                  onChange={(event) => setPrice(event.target.value)}
                  className="h-11 rounded-xl placeholder:text-slate-400 dark:placeholder:text-slate-500 aria-invalid:border-red-500"
                />
                {!validPrice && (
                  <p className="text-xs text-destructive">
                    Ingresá un importe válido con hasta dos decimales, sin
                    separador de miles.
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  El importe definitivo se confirma en la farmacia.
                </p>
              </div>
            </div>
            <div className="space-y-2">
              <label htmlFor={thresholdId} className="text-sm font-medium">
                Stock mínimo para alertas
              </label>
              <Input
                id={thresholdId}
                inputMode="numeric"
                value={threshold}
                maxLength={10}
                disabled={disabled}
                aria-invalid={!validThreshold}
                onChange={(e) => setThreshold(e.target.value)}
                className="h-11 rounded-xl aria-invalid:border-red-500"
              />
              {!validThreshold && (
                <p className="text-xs text-destructive">
                  Ingresá un número entero entre 0 y {MAX_QUANTITY}.
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                Recibirás una alerta al llegar a este límite. Con 0 solo se
                avisa cuando se agota.
              </p>
            </div>
            <label
              htmlFor={unknownId}
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 text-sm"
            >
              <input
                id={unknownId}
                type="checkbox"
                checked={unknownPrice}
                disabled={disabled}
                onChange={(event) => setUnknownPrice(event.target.checked)}
                className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[#1679ae] disabled:cursor-not-allowed"
              />
              <span>
                <span className="font-medium">
                  Precio a confirmar en la farmacia
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  No se mostrará un importe estimado.
                </span>
              </span>
            </label>
            <label
              htmlFor={activeId}
              className="flex cursor-pointer items-start justify-between gap-3 rounded-xl border border-border p-3"
            >
              <span className="min-w-0">
                <span className="text-sm font-semibold">
                  Publicación {active ? "activa" : "inactiva"}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {active
                    ? "Puede aparecer en el catálogo público. El stock determina si admite reservas."
                    : "No se ofrece al público. Podés activarla más adelante."}
                </span>
              </span>
              <span className="relative inline-flex shrink-0 items-center">
                <input
                  id={activeId}
                  type="checkbox"
                  role="switch"
                  aria-label="Activar publicación"
                  checked={active}
                  disabled={disabled}
                  onChange={(event) => setActive(event.target.checked)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "h-6 w-11 rounded-full bg-slate-300 transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-brand/40 peer-disabled:opacity-50 dark:bg-slate-700",
                    active && "bg-[#1679ae] dark:bg-[#1679ae]",
                  )}
                />
                <span
                  className={cn(
                    "pointer-events-none absolute left-1 size-4 rounded-full bg-white shadow transition-transform",
                    active && "translate-x-5",
                  )}
                />
              </span>
            </label>
            <div className="flex items-start gap-2 rounded-xl bg-sky-50 p-3 text-xs leading-relaxed text-sky-800 dark:bg-sky-950/30 dark:text-sky-200">
              <Info className="mt-0.5 size-4 shrink-0" />
              <span>
                Los datos e imágenes pertenecen al catálogo general. Podés
                modificar precio, visibilidad y alertas; el stock se administra
                mediante movimientos.
              </span>
            </div>
          </div>
          {attempted && !validForm && (
            <p role="alert" className="text-sm text-destructive">
              Revisá los campos indicados y seleccioná un producto.
            </p>
          )}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
        <footer
          className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border/60 p-4 sm:px-5"
          style={{ flexShrink: 0 }}
        >
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onClose}
            className="cursor-pointer rounded-xl"
          >
            {requiresRefresh ? "Cerrar" : "Cancelar"}
          </Button>
          <Button
            type="submit"
            disabled={disabled}
            className="cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover disabled:cursor-not-allowed"
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {busy
              ? "Guardando..."
              : editing
                ? "Guardar cambios"
                : "Agregar producto"}
          </Button>
        </footer>
      </form>
    </DialogContent>
  );
}
