import { CatalogSuggestions } from "./CatalogSuggestions";
import { suggestionInput } from "../suggestionInput";
import type { CatalogSuggestion } from "../catalogSuggestionsApi";
import { catalogApi } from "../catalogApi";
import type { InventoryProduct } from "@/features/inventory/inventoryApi";
import { useId, useRef, useState, type FormEvent } from "react";
import {
  ClipboardPlus,
  Info,
  LoaderCircle,
  Send,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { store } from "@/app/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import type { InventoryOwner } from "@/features/inventory/inventoryApi";
import type { NamedReference } from "../catalogApi";
import {
  useSubmitMyCatalogRequestMutation,
  type CatalogRequestInput,
  type CatalogRequestType,
  type ProductPayload,
} from "../catalogRequestsApi";
import { ProductImageDraftGallery } from "@/features/media/components/ProductImageDraftGallery";
import { useStageCatalogImageMutation } from "../catalogRequestsApi";
import { CatalogReferenceSelect } from "./CatalogReferenceSelect";
import {
  catalogUnitOptions,
  requestTypeLabels,
} from "../catalogRequest.constants";
const fieldClass =
  "h-11 rounded-xl placeholder:text-slate-400! placeholder:opacity-100 dark:placeholder:text-slate-500!";
const invalidClass =
  "border-red-500! focus-visible:border-red-500! focus-visible:ring-red-500/20! dark:border-red-400!";
type Field =
  | "name"
  | "presentation"
  | "dose"
  | "unit"
  | "barcode"
  | "description";
type FieldErrors = Partial<Record<Field, string>>;
const fieldOrder: Field[] = [
  "name",
  "presentation",
  "dose",
  "unit",
  "barcode",
  "description",
];
function FieldError({ id, message }: { id: string; message?: string }) {
  return message ? (
    <p
      id={id}
      className="flex items-start gap-1.5 text-xs font-medium text-red-600 dark:text-red-400"
    >
      <AlertCircle aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      {message}
    </p>
  ) : null;
}
const fieldGroup = "min-w-0 space-y-2";
export function CatalogRequestDialog({
  owner,
  initialType,
  onClose,
  onBusyChange,
  onSaved,
  onUseExisting,
}: {
  owner: InventoryOwner;
  initialType: CatalogRequestType;
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
  onSaved: () => Promise<void>;
  onUseExisting?: (product: InventoryProduct) => void;
}) {
  const id = useId();
  const [type, setType] = useState(
    initialType === "PRODUCT_IMAGES" ? "PRODUCT" : initialType,
  );
  const [files, setFiles] = useState<Blob[]>([]);
  const [stageImage] = useStageCatalogImageMutation();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [barcode, setBarcode] = useState("");
  const [presentation, setPresentation] = useState("");
  const [dose, setDose] = useState("");
  const [unit, setUnit] = useState("");
  const [laboratory, setLaboratory] = useState<NamedReference | null>(null);
  const [category, setCategory] = useState<NamedReference | null>(null);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const [submitRequest] = useSubmitMyCatalogRequestMutation();
  const product = type === "PRODUCT";
  const errors: FieldErrors = {};
  if (name.trim().length < 2)
    errors.name = name.trim()
      ? "Ingresá al menos 2 caracteres."
      : "El nombre es obligatorio.";
  else if (name.trim().length > 255)
    errors.name = "El nombre no puede superar 255 caracteres.";
  if (product) {
    if (presentation.trim().length > 100)
      errors.presentation = "La presentación no puede superar 100 caracteres.";
    if (
      dose.trim() &&
      (!/^\d+$/.test(dose.trim()) || Number(dose) > 2147483647)
    )
      errors.dose = "Ingresá un número entero entre 0 y 2.147.483.647.";
    if (unit && !catalogUnitOptions.some((option) => option.value === unit))
      errors.unit = "Seleccioná una unidad válida.";
    if (barcode.trim() && barcode.trim().length < 4)
      errors.barcode = "Ingresá al menos 4 caracteres.";
    else if (barcode.trim().length > 100)
      errors.barcode = "El código no puede superar 100 caracteres.";
    if (description.trim().length > 2000)
      errors.description = "La descripción no puede superar 2000 caracteres.";
  }
  const invalidFields = fieldOrder.filter((field) => Boolean(errors[field]));
  const [loadExisting, loadingExisting] =
    catalogApi.useLazyGetCatalogProductQuery();
  const disabled = busy || uncertain || loadingExisting.isFetching;
  function touch(field: Field) {
    setTouched((previous) => ({ ...previous, [field]: true }));
  }
  function visibleError(field: Field) {
    return attempted || touched[field] ? errors[field] : undefined;
  }
  function fieldProps(field: Field) {
    const message = visibleError(field);
    return {
      id: `${id}-${field}`,
      onBlur: () => touch(field),
      "aria-invalid": Boolean(message),
      "aria-describedby": message ? `${id}-${field}-error` : undefined,
    };
  }
  function inputClass(field: Field) {
    return `${fieldClass} ${visibleError(field) ? invalidClass : ""}`;
  }
  function focusFirstError(field: Field) {
    const element = formRef.current?.querySelector<HTMLElement>(
      `[id="${id}-${field}"]`,
    );
    element?.focus({ preventScroll: true });
    element?.scrollIntoView({ block: "center", behavior: "auto" });
  }
  function currentSession() {
    const auth = store.getState().auth;
    return (
      auth.generation === owner.generation &&
      auth.session?.user.id === owner.userId &&
      auth.session?.user.role === "PHARMACIST"
    );
  }
  function changeType(value: Exclude<CatalogRequestType, "PRODUCT_IMAGES">) {
    setType(value);
    setFiles([]);
    setName("");
    setDescription("");
    setBarcode("");
    setPresentation("");
    setDose("");
    setUnit("");
    setLaboratory(null);
    setCategory(null);
    setError("");
    setTouched({});
    setAttempted(false);
  }
  async function chooseExistingProduct(candidate: CatalogSuggestion) {
    if (
      disabled ||
      pending.current ||
      !onUseExisting ||
      !currentSession() ||
      candidate.conflicts.length
    )
      return;
    if (
      !window.confirm(
        "¿Usar este producto existente? Se descartarán los datos e imágenes de esta solicitud sin enviar.",
      )
    )
      return;
    pending.current = true;
    setBusy(true);
    onBusyChange(true);
    setError("");
    try {
      const existing = await loadExisting(candidate.id, false).unwrap();
      if (currentSession()) onUseExisting(existing);
    } catch {
      if (currentSession())
        setError(
          "No se pudo abrir el producto existente. Buscalo desde Inventario o continuá revisando la solicitud.",
        );
    } finally {
      pending.current = false;
      setBusy(false);
      onBusyChange(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || uncertain || !currentSession()) return;
    setAttempted(true);
    setError("");
    if (invalidFields.length) {
      focusFirstError(invalidFields[0]);
      return;
    }
    const payload: ProductPayload = {
      name: name.trim(),
      ...(description.trim() ? { description: description.trim() } : {}),
      ...(barcode.trim() ? { barcode: barcode.trim() } : {}),
      ...(presentation.trim() ? { presentation: presentation.trim() } : {}),
      ...(dose.trim() ? { dose: Number(dose) } : {}),
      ...(unit.trim() ? { unit: unit.trim() } : {}),
      ...(laboratory ? { laboratoryId: laboratory.id } : {}),
      ...(category ? { categoryId: category.id } : {}),
    };
    const body: CatalogRequestInput = product
      ? { type: "PRODUCT", payload }
      : ({ type, payload: { name: name.trim() } } as CatalogRequestInput);
    pending.current = true;
    onBusyChange(true);
    setBusy(true);
    setError("");
    let close = false;
    let submitting = false;
    try {
      if (body.type === "PRODUCT" && files.length) {
        const imageIds: string[] = [];
        for (const file of files) {
          if (!currentSession()) return;
          imageIds.push((await stageImage({ owner, file }).unwrap()).id);
        }
        body.imageIds = imageIds;
      }
      if (!currentSession()) return;
      submitting = true;
      await submitRequest({ owner, body }).unwrap();
      if (!currentSession()) return;
      toast.success("Solicitud enviada correctamente.");
      await onSaved().catch(() => {
        if (currentSession())
          toast.warning(
            "Solicitud guardada. Actualizá el historial para verla.",
          );
      });
      close = true;
    } catch (err) {
      if (!currentSession()) return;
      if (!submitting) {
        setError(
          "No pudimos cargar las imágenes. Revisá tu conexión e intentá nuevamente.",
        );
        return;
      }
      const status =
        typeof err === "object" && err !== null && "status" in err
          ? err.status
          : undefined;
      const unknown =
        status === "FETCH_ERROR" ||
        status === "TIMEOUT_ERROR" ||
        status === "PARSING_ERROR" ||
        (typeof status === "number" && status >= 500);
      setUncertain(unknown);
      const errorCode =
        typeof err === "object" &&
        err !== null &&
        "data" in err &&
        typeof err.data === "object" &&
        err.data !== null &&
        "code" in err.data
          ? err.data.code
          : undefined;
      setError(
        errorCode === "CATALOG_IMAGE_UNAVAILABLE"
          ? "Una imagen temporal ya no está disponible. Volvé a enviar para cargarla nuevamente."
          : errorCode === "CATALOG_REFERENCE_EXISTS"
            ? "Ese registro ya existe en el catálogo. Buscalo y seleccionalo; no hace falta solicitar su alta."
            : errorCode === "CATALOG_UNIT_INVALID"
              ? "Seleccioná una unidad válida del listado."
              : status === 409
                ? "Ya existe una solicitud pendiente equivalente o el código de barras pertenece a un producto del catálogo."
                : status === 400
                  ? "Revisá los datos y las referencias seleccionadas."
                  : status === 401 || status === 403
                    ? "No tenés permisos para enviar esta solicitud."
                    : unknown
                      ? "No pudimos confirmar el envío. Cerrá el formulario y revisá el historial antes de reenviar."
                      : "No pudimos enviar la solicitud. Intentá nuevamente.",
      );
      if (unknown) await onSaved().catch(() => undefined);
    } finally {
      pending.current = false;
      onBusyChange(false);
      setBusy(false);
      if (close && currentSession()) onClose();
    }
  }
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
        minWidth: 0,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
      className="min-h-0 min-w-0 gap-0 rounded-2xl border-slate-200 bg-white p-0 shadow-xl **:data-[slot=dialog-close]:cursor-pointer dark:border-slate-800 dark:bg-slate-900"
    >
      <DialogHeader className="shrink-0 border-b border-border/60 p-4 pr-12 text-left sm:p-5 sm:pr-12">
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
            <ClipboardPlus className="size-6" />
          </div>
          <div className="min-w-0 space-y-1">
            <DialogTitle className="text-xl">Nueva solicitud</DialogTitle>
            <DialogDescription>
              Proponé un alta en el catálogo general.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>
      <form
        ref={formRef}
        noValidate
        onSubmit={(e) => void submit(e)}
        className="flex min-h-0 min-w-0 flex-1 flex-col"
        style={{
          minHeight: 0,
          flex: "1 1 auto",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          className="catalog-scrollbar min-h-0 min-w-0 flex-1 space-y-4 overflow-x-hidden overflow-y-auto p-4 sm:p-5"
          style={{ minHeight: 0, overflowY: "auto", overflowX: "hidden" }}
        >
          <fieldset disabled={disabled} className="min-w-0 space-y-2">
            <legend className="text-sm font-medium">Tipo de solicitud</legend>
            <div className="grid grid-cols-3 gap-2">
              {(["PRODUCT", "LABORATORY", "CATEGORY"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-pressed={type === value}
                  onClick={() => changeType(value)}
                  className={`min-w-0 cursor-pointer whitespace-normal rounded-xl border px-2 py-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed sm:text-sm ${type === value ? "border-brand bg-brand! text-brand-foreground! hover:bg-brand-hover!" : "border-border bg-background! text-foreground! hover:border-brand/40 hover:bg-brand-soft! hover:text-brand-text!"}`}
                >
                  {requestTypeLabels[value]}
                </button>
              ))}
            </div>
          </fieldset>
          <div className={fieldGroup}>
            <label htmlFor={`${id}-name`} className="text-sm font-medium">
              Nombre <span className="text-destructive">*</span>
            </label>
            <Input
              {...fieldProps("name")}
              required
              minLength={2}
              maxLength={255}
              value={name}
              disabled={disabled}
              onChange={(e) => {
                setName(e.target.value);
                touch("name");
              }}
              placeholder={
                type === "PRODUCT"
                  ? "Ej. Ibuprofeno..."
                  : type === "LABORATORY"
                    ? "Ej. Casasco..."
                    : "Ej. Dermocosmética..."
              }
              className={inputClass("name")}
            />
            <FieldError
              id={`${id}-name-error`}
              message={visibleError("name")}
            />
          </div>
          {product && (
            <>
              <CatalogReferenceSelect
                owner={owner}
                type="LABORATORY"
                value={laboratory}
                onChange={setLaboratory}
                disabled={disabled}
              />
              <CatalogReferenceSelect
                owner={owner}
                type="CATEGORY"
                value={category}
                onChange={setCategory}
                disabled={disabled}
              />
              <p className="text-xs text-muted-foreground">
                Las referencias son opcionales. Si no existe un laboratorio o
                categoría, solicitá primero su alta y seleccionalo cuando sea
                aprobado.
              </p>
              <div className={fieldGroup}>
                <label
                  htmlFor={`${id}-presentation`}
                  className="text-sm font-medium"
                >
                  Presentación{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (opcional)
                  </span>
                </label>
                <Input
                  {...fieldProps("presentation")}
                  value={presentation}
                  maxLength={100}
                  disabled={disabled}
                  onChange={(e) => setPresentation(e.target.value)}
                  placeholder="Ej. 20 comprimidos..."
                  className={inputClass("presentation")}
                />
                <FieldError
                  id={`${id}-presentation-error`}
                  message={visibleError("presentation")}
                />
              </div>
              <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
                <div className={fieldGroup}>
                  <label htmlFor={`${id}-dose`} className="text-sm font-medium">
                    Dosis / contenido
                  </label>
                  <Input
                    {...fieldProps("dose")}
                    inputMode="numeric"
                    value={dose}
                    maxLength={10}
                    disabled={disabled}
                    onChange={(e) => {
                      setDose(e.target.value);
                      touch("dose");
                    }}
                    placeholder="Ej. 400..."
                    className={inputClass("dose")}
                  />
                  <FieldError
                    id={`${id}-dose-error`}
                    message={visibleError("dose")}
                  />
                </div>
                <div className={fieldGroup}>
                  <label htmlFor={`${id}-unit`} className="text-sm font-medium">
                    Unidad
                  </label>
                  <div className="relative">
                    <select
                      {...fieldProps("unit")}
                      value={unit}
                      disabled={disabled}
                      onChange={(e) => setUnit(e.target.value)}
                      className={`h-11 w-full min-w-0 cursor-pointer appearance-none rounded-xl border border-input bg-background pl-3 pr-8 text-sm outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed dark:scheme-dark ${unit ? "text-foreground" : "text-slate-400 dark:text-slate-500"} ${visibleError("unit") ? invalidClass : ""}`}
                    >
                      <option value="">Sin especificar...</option>
                      {catalogUnitOptions.map((option) => (
                        <option
                          key={option.value}
                          value={option.value}
                          className="text-foreground"
                        >
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
                  </div>
                  <FieldError
                    id={`${id}-unit-error`}
                    message={visibleError("unit")}
                  />
                </div>
              </div>
              <div className={fieldGroup}>
                <label
                  htmlFor={`${id}-barcode`}
                  className="text-sm font-medium"
                >
                  Código de barras{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (opcional)
                  </span>
                </label>
                <Input
                  {...fieldProps("barcode")}
                  value={barcode}
                  maxLength={100}
                  disabled={disabled}
                  onChange={(e) => {
                    setBarcode(e.target.value);
                    touch("barcode");
                  }}
                  placeholder="Ej. 7791234567890..."
                  className={inputClass("barcode")}
                />
                <FieldError
                  id={`${id}-barcode-error`}
                  message={visibleError("barcode")}
                />
              </div>
              <div className={fieldGroup}>
                <label
                  htmlFor={`${id}-description`}
                  className="text-sm font-medium"
                >
                  Descripción{" "}
                  <span className="text-xs font-normal text-muted-foreground">
                    (opcional)
                  </span>
                </label>
                <textarea
                  {...fieldProps("description")}
                  value={description}
                  maxLength={2000}
                  rows={3}
                  disabled={disabled}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`w-full resize-y rounded-xl border border-input bg-transparent p-3 text-sm outline-none placeholder:text-slate-400! placeholder:opacity-100 focus-visible:ring-2 focus-visible:ring-brand/30 dark:placeholder:text-slate-500! ${visibleError("description") ? invalidClass : ""}`}
                  placeholder="Información comercial del producto..."
                />
                <FieldError
                  id={`${id}-description-error`}
                  message={visibleError("description")}
                />
                <p className="text-right text-xs text-muted-foreground">
                  {description.length}/2000
                </p>
              </div>
            </>
          )}
          <CatalogSuggestions
            owner={{
              userId: owner.userId,
              generation: owner.generation,
              role: "PHARMACIST",
            }}
            input={suggestionInput(type, {
              name,
              barcode,
              dose,
              unit,
              presentation,
              laboratoryId: laboratory?.id,
            })}
            disabled={disabled}
            onSelect={
              product && onUseExisting
                ? (candidate) => void chooseExistingProduct(candidate)
                : undefined
            }
            actionLabel="Usar producto existente"
            hint={
              product
                ? "Si es el mismo producto, agregalo a tu inventario sin solicitar otro registro. Compará dosis, unidad y presentación."
                : "Si el registro ya existe, no hace falta solicitar su alta: podés seleccionarlo al cargar un producto."
            }
          />
          {product && (
            <ProductImageDraftGallery
              files={files}
              onChange={setFiles}
              disabled={disabled}
            />
          )}
          <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-900 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-200">
            <Info className="mt-0.5 size-4 shrink-0" />
            <p>
              La solicitud será revisada por un administrador, que podrá
              corregir los datos o vincularla con un registro existente.{" "}
              {product &&
                "Si corresponde, se creará una publicación inactiva con stock cero y precio a confirmar."}
            </p>
          </div>
        </div>
        <footer className="shrink-0 space-y-3 border-t border-border/60 p-4">
          {error ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300"
            >
              <AlertCircle className="size-4 shrink-0" />
              {error}
            </div>
          ) : invalidFields.length > 0 &&
            (attempted || invalidFields.some((field) => touched[field])) ? (
            <p
              role="status"
              className="flex items-start gap-2 text-xs font-medium text-red-600 dark:text-red-400"
            >
              <AlertCircle className="size-4 shrink-0" />
              Revisá{" "}
              {invalidFields.length === 1
                ? "el campo indicado"
                : `los ${invalidFields.length} campos indicados`}{" "}
              antes de enviar la solicitud.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              * Campos obligatorios.
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={onClose}
              className="cursor-pointer rounded-xl"
            >
              {uncertain ? "Cerrar" : "Cancelar"}
            </Button>
            <Button
              type="submit"
              disabled={disabled}
              className="cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover disabled:cursor-not-allowed"
            >
              {busy ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Send className="size-4" />
              )}{" "}
              Enviar solicitud
            </Button>
          </div>
        </footer>
      </form>
    </DialogContent>
  );
}
