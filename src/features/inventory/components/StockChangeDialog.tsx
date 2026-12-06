import { useId, useRef, useState, type FormEvent } from "react";
import {
  Boxes,
  ArrowRight,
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
import type { InventoryOwner, InventoryListing } from "../inventoryApi";
import {
  useChangeStockMutation,
  type ManualReason,
  type StockOperation,
} from "../stockApi";
import { InventoryProductPreview } from "./InventoryProductSelect";
const max = 2147483647;
const field =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm placeholder:text-slate-400 dark:placeholder:text-slate-500 aria-invalid:border-red-500";
const reasons: Record<
  StockOperation,
  { value: ManualReason; label: string }[]
> = {
  add: [
    { value: "RESTOCK", label: "Reposición de mercadería" },
    { value: "ADJUSTMENT", label: "Corrección de inventario" },
    { value: "OTHER", label: "Otro" },
  ],
  remove: [
    { value: "DAMAGED", label: "Producto deteriorado" },
    { value: "EXPIRED", label: "Producto vencido" },
    { value: "ADJUSTMENT", label: "Corrección de inventario" },
    { value: "OTHER", label: "Otro" },
  ],
  adjust: [
    { value: "ADJUSTMENT", label: "Conteo físico / corrección" },
    { value: "OTHER", label: "Otro" },
  ],
};
interface Props {
  owner: InventoryOwner;
  listing: InventoryListing;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onBusyChange: (v: boolean) => void;
}
export function StockChangeDialog({
  owner,
  listing,
  onClose,
  onSaved,
  onBusyChange,
}: Props) {
  const [operation, setOperation] = useState<StockOperation>("add");
  const [quantity, setQuantity] = useState("");
  const [reason, setReason] = useState<ManualReason | "">("");
  const [notes, setNotes] = useState("");
  const [attempted, setAttempted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [blocked, setBlocked] = useState(false);
  const pending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const id = useId();
  const [change] = useChangeStockMutation();
  const before = listing.quantity;
  const amount = Number(quantity);
  const after =
    operation === "add"
      ? before + amount
      : operation === "remove"
        ? before - amount
        : amount;
  const quantityValid =
    /^\d+$/.test(quantity) &&
    Number.isSafeInteger(amount) &&
    amount <= max &&
    (operation === "adjust" || amount > 0) &&
    after >= 0 &&
    after <= max &&
    after !== before;
  const reasonValid =
    reason !== "" && reasons[operation].some((r) => r.value === reason);
  const notesValid = reason !== "OTHER" || notes.trim().length > 0;
  const current = () => {
    const a = store.getState().auth;
    return (
      a.generation === owner.generation &&
      a.session?.user.id === owner.userId &&
      a.session?.user.role === "PHARMACIST"
    );
  };
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (pending.current || blocked || !current()) return;
    setAttempted(true);
    if (!quantityValid || !reasonValid || !notesValid || !reason) {
      requestAnimationFrame(() => {
        const el = formRef.current?.querySelector<HTMLElement>(
          '[aria-invalid="true"]',
        );
        el?.focus();
        el?.scrollIntoView({ block: "nearest" });
      });
      return;
    }
    pending.current = true;
    onBusyChange(true);
    setBusy(true);
    setError("");
    let close = false;
    try {
      await change({
        ...owner,
        id: listing.id,
        body: {
          operation,
          quantity: amount,
          expectedQuantity: before,
          reason,
          notes: notes.trim() || undefined,
        },
      }).unwrap();
      if (!current()) return;
      toast.success("Movimiento registrado.");
      await onSaved().catch(() => {
        if (current())
          toast.warning("Movimiento guardado. Actualizá el inventario.");
      });
      close = true;
    } catch (err) {
      if (!current()) return;
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? err.status
          : null;
      setError(
        status === 409
          ? "El stock cambió o la operación ya no es válida. Cerrá y volvé a abrir con los datos actualizados."
          : status === 400
            ? "Revisá los datos del movimiento."
            : status === 403
              ? "No tenés permisos para esta operación."
              : "No pudimos confirmar el movimiento. Actualizá el inventario antes de reintentar.",
      );
      if (status !== 400 && status !== 403) {
        setBlocked(true);
        await onSaved().catch(() => undefined);
      }
    } finally {
      pending.current = false;
      setBusy(false);
      onBusyChange(false);
      if (close && current()) onClose();
    }
  }
  const disabled = busy || blocked;
  return (
    <DialogContent
      showCloseButton={!busy}
      onEscapeKeyDown={(e) => {
        if (pending.current) e.preventDefault();
      }}
      onInteractOutside={(e) => {
        if (pending.current) e.preventDefault();
      }}
      style={{
        width: "calc(100% - 2rem)",
        maxWidth: "36rem",
        maxHeight: "calc(100dvh - 2rem)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
      className="min-w-0 gap-0 rounded-2xl bg-white p-0 dark:bg-slate-900"
    >
      <DialogHeader className="shrink-0 border-b border-border p-5 pr-12 text-left">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
            <Boxes className="size-6" />
          </div>
          <div>
            <DialogTitle className="text-xl">Gestionar stock</DialogTitle>
            <DialogDescription>
              Registrá una entrada, salida o ajuste.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <form
        ref={formRef}
        onSubmit={(e) => void submit(e)}
        noValidate
        style={{
          display: "flex",
          flexDirection: "column",
          minHeight: 0,
          flex: "1 1 auto",
        }}
      >
        <div className="catalog-scrollbar min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-4 sm:p-5">
          <InventoryProductPreview product={listing.product} />
          <fieldset disabled={disabled} className="space-y-2">
            <legend className="mb-2 text-sm font-medium">Operación</legend>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { value: "add", label: "Agregar" },
                  { value: "remove", label: "Retirar" },
                  { value: "adjust", label: "Ajustar" },
                ] as const
              ).map((item) => (
                <button
                  type="button"
                  key={item.value}
                  aria-pressed={operation === item.value}
                  onClick={() => {
                    setOperation(item.value);
                    setReason("");
                    setQuantity("");
                    setAttempted(false);
                  }}
                  className={cn(
                    "cursor-pointer rounded-xl border px-2 py-3 text-sm font-medium disabled:cursor-not-allowed",
                    operation === item.value
                      ? "border-brand bg-brand text-brand-foreground hover:bg-brand-hover"
                      : "border-border hover:bg-brand-soft hover:text-brand-text",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="space-y-1">
            <label htmlFor={id + "quantity"} className="text-sm font-medium">
              {operation === "adjust"
                ? "Nueva cantidad disponible"
                : "Cantidad de unidades"}{" "}
              *
            </label>
            <Input
              id={id + "quantity"}
              disabled={disabled}
              inputMode="numeric"
              maxLength={10}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              placeholder="Ej. 10..."
              aria-invalid={(attempted || quantity !== "") && !quantityValid}
              className={field}
            />
            {(attempted || quantity !== "") && !quantityValid && (
              <p className="text-xs text-destructive">
                Ingresá una cantidad válida que cambie el stock, sin dejarlo
                negativo ni superar el máximo.
              </p>
            )}
          </div>
          <div className="space-y-1">
            <label htmlFor={id + "reason"} className="text-sm font-medium">
              Motivo *
            </label>
            <select
              id={id + "reason"}
              className={cn(field, "cursor-pointer")}
              disabled={disabled}
              value={reason}
              onChange={(e) => setReason(e.target.value as ManualReason | "")}
              aria-invalid={attempted && !reasonValid}
            >
              <option value="">Seleccionar motivo...</option>
              {reasons[operation].map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
            {attempted && !reasonValid && (
              <p className="text-xs text-destructive">Seleccioná un motivo.</p>
            )}
          </div>
          <div className="space-y-1">
            <label htmlFor={id + "notes"} className="text-sm font-medium">
              Observaciones {reason === "OTHER" ? "*" : "(opcional)"}
            </label>
            <textarea
              id={id + "notes"}
              disabled={disabled}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={500}
              rows={3}
              placeholder="Información adicional..."
              aria-invalid={attempted && !notesValid}
              className={cn(field, "h-auto py-2")}
            />
            {attempted && !notesValid && (
              <p className="text-xs text-destructive">
                Explicá el motivo del movimiento.
              </p>
            )}
          </div>
          <div className="grid grid-cols-3 items-center rounded-xl border border-border bg-slate-50 p-3 text-center dark:bg-slate-800">
            <div>
              <p className="text-xs text-muted-foreground">Actual</p>
              <p className="text-xl font-bold tabular-nums">{before}</p>
            </div>
            <div className="flex flex-col items-center">
              <ArrowRight className="size-5 text-muted-foreground" />
              <span
                className={cn(
                  "text-sm font-semibold",
                  after < before
                    ? "text-red-600 dark:text-red-300"
                    : "text-emerald-600 dark:text-emerald-300",
                )}
              >
                {quantityValid
                  ? `${after - before > 0 ? "+" : ""}${after - before}`
                  : "—"}
              </span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Nuevo</p>
              <p className="text-xl font-bold tabular-nums">
                {quantityValid ? after : "—"}
              </p>
            </div>
          </div>
          {error && (
            <div
              role="alert"
              className="flex gap-2 rounded-xl bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300"
            >
              <AlertCircle className="size-5 shrink-0" />
              {error}
            </div>
          )}
        </div>
        <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-border p-4">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={onClose}
            className="cursor-pointer rounded-xl"
          >
            {blocked ? "Cerrar" : "Cancelar"}
          </Button>
          <Button
            type="submit"
            disabled={disabled}
            className="cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
          >
            {busy ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Save className="size-4" />
            )}
            {busy ? "Registrando..." : "Registrar movimiento"}
          </Button>
        </footer>
      </form>
    </DialogContent>
  );
}
