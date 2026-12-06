import { useId, useRef, useState, type FormEvent } from "react";
import { AlertCircle, Save, RotateCcw, Info, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { store } from "@/app/store";
import {
  useUpdateMyPharmacyCommercialMutation,
  type PharmacyCommercial,
  type PharmacyOwner,
  type CommercialFields,
} from "../myPharmacyApi";
const fields = [
  {
    key: "name",
    label: "Nombre comercial *",
    placeholder: "Ej. Farmacia Central...",
    max: 200,
  },
  {
    key: "description",
    label: "Descripción",
    placeholder: "Contanos sobre tu farmacia...",
    max: 2000,
  },
  {
    key: "phone",
    label: "Teléfono",
    placeholder: "Ej. 543411234567...",
    max: 15,
  },
  {
    key: "commercialEmail",
    label: "Correo comercial",
    placeholder: "Ej. contacto@farmacia.com...",
    max: 254,
  },
  {
    key: "whatsapp",
    label: "WhatsApp",
    placeholder: "Ej. 5493411234567...",
    max: 15,
  },
  { key: "website", label: "Sitio web", placeholder: "https://...", max: 500 },
] as const;
type Key = (typeof fields)[number]["key"];
type Values = Record<Key, string>;
function values(p: PharmacyCommercial): Values {
  return {
    name: p.name ?? "",
    description: p.description ?? "",
    phone: p.phone ?? "",
    commercialEmail: p.commercialEmail ?? "",
    whatsapp: p.whatsapp ?? "",
    website: p.website ?? "",
  };
}
function validate(v: Values) {
  const e: Partial<Record<Key, string>> = {};
  if (v.name.trim().length < 2) e.name = "Ingresá al menos 2 caracteres.";
  for (const f of fields)
    if (v[f.key].trim().length > f.max)
      e[f.key] = `Máximo ${f.max} caracteres.`;
  if (v.phone.trim() && !/^[1-9]\d{0,14}$/.test(v.phone.trim()))
    e.phone = "Ingresá hasta 15 dígitos, sin espacios ni cero inicial.";
  if (v.whatsapp.trim() && !/^[1-9]\d{6,14}$/.test(v.whatsapp.trim()))
    e.whatsapp =
      "Ingresá entre 7 y 15 dígitos en formato internacional, sin +.";
  if (
    v.commercialEmail.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.commercialEmail.trim())
  )
    e.commercialEmail = "Ingresá un correo válido.";
  if (v.website.trim()) {
    try {
      const url = new URL(v.website.trim());
      if (
        !["http:", "https:"].includes(url.protocol) ||
        !url.hostname ||
        url.username ||
        url.password
      )
        throw Error();
    } catch {
      e.website = "Ingresá una URL válida que comience con https:// o http://.";
    }
  }
  return e;
}
const fieldClass =
  "rounded-xl placeholder:text-slate-400! dark:placeholder:text-slate-500!";
export function PharmacyCommercialForm({
  owner,
  pharmacy,
}: {
  owner: PharmacyOwner;
  pharmacy: PharmacyCommercial;
}) {
  const id = useId();
  const [initial, setInitial] = useState(() => values(pharmacy));
  const [draft, setDraft] = useState(() => values(pharmacy));
  const [touched, setTouched] = useState<Partial<Record<Key, boolean>>>({});
  const [attempted, setAttempted] = useState(false);
  const [error, setError] = useState("");
  const [mutate, { isLoading }] = useUpdateMyPharmacyCommercialMutation();
  const pending = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const errors = validate(draft);
  const changed = fields.filter(
    (f) => draft[f.key].trim() !== initial[f.key].trim(),
  );
  const remoteChanged = fields.some(
    (f) => values(pharmacy)[f.key] !== initial[f.key],
  );
  function reset() {
    const next = values(pharmacy);
    setDraft(next);
    setInitial(next);
    setTouched({});
    setAttempted(false);
    setError("");
  }
  function current() {
    const a = store.getState().auth;
    return (
      a.session?.user.id === owner.userId &&
      a.generation === owner.generation &&
      a.session?.user.role === "PHARMACIST"
    );
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current || !current()) return;
    setAttempted(true);
    setError("");
    const invalid = fields.find((f) => errors[f.key]);
    if (invalid) {
      form.current
        ?.querySelector<HTMLElement>(`[id="${id}-${invalid.key}"]`)
        ?.focus();
      return;
    }
    if (!changed.length) return;
    if (remoteChanged) {
      setError(
        "La información cambió en otra sesión. Restablecé el formulario antes de guardar.",
      );
      return;
    }
    const body: Partial<CommercialFields> = {};
    for (const f of changed) {
      const value = draft[f.key].trim();
      if (f.key === "name") body.name = value;
      else body[f.key] = value || null;
    }
    pending.current = true;
    try {
      const saved = await mutate({ owner, body }).unwrap();
      if (!current()) return;
      const next = values(saved);
      setDraft(next);
      setInitial(next);
      setTouched({});
      setAttempted(false);
      toast.success("Información comercial actualizada.");
    } catch {
      if (current())
        setError(
          "No pudimos confirmar los cambios. Actualizá la información antes de volver a guardar.",
        );
    } finally {
      pending.current = false;
    }
  }
  return (
    <form
      ref={form}
      noValidate
      onSubmit={submit}
      className="space-y-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6"
    >
      <div>
        <h2 className="text-lg font-semibold">Información comercial</h2>
        <p className="text-sm text-muted-foreground">
          Estos datos estarán visibles en el perfil público de tu farmacia.
        </p>
      </div>
      {remoteChanged && (
        <p
          role="status"
          className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/30 dark:text-amber-300"
        >
          Hay información más reciente. Usá Restablecer para cargarla.
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((f) => {
          const invalid =
            attempted || touched[f.key] ? errors[f.key] : undefined;
          const props = {
            id: `${id}-${f.key}`,
            value: draft[f.key],
            disabled: isLoading,
            maxLength: f.max,
            placeholder: f.placeholder,
            onBlur: () => setTouched((p) => ({ ...p, [f.key]: true })),
            "aria-invalid": !!invalid,
            "aria-describedby": invalid ? `${id}-${f.key}-error` : undefined,
            className: cn(
              fieldClass,
              invalid &&
                "border-red-500! focus-visible:border-red-500! focus-visible:ring-red-500/20!",
            ),
          };
          return (
            <div
              key={f.key}
              className={cn(
                "min-w-0 space-y-2",
                (f.key === "name" || f.key === "description") &&
                  "sm:col-span-2",
              )}
            >
              <label htmlFor={props.id} className="text-sm font-medium">
                {f.label}
              </label>
              {f.key === "description" ? (
                <textarea
                  {...props}
                  rows={4}
                  className={cn(
                    props.className,
                    "w-full resize-y border border-input bg-transparent p-3 text-sm",
                  )}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, [f.key]: e.target.value }))
                  }
                />
              ) : (
                <Input
                  {...props}
                  className={cn(props.className, "h-11")}
                  inputMode={
                    f.key === "phone" || f.key === "whatsapp"
                      ? "tel"
                      : f.key === "commercialEmail"
                        ? "email"
                        : "text"
                  }
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, [f.key]: e.target.value }))
                  }
                />
              )}
              {invalid && (
                <p
                  id={`${id}-${f.key}-error`}
                  className="flex gap-1 text-xs text-red-600 dark:text-red-400"
                >
                  <AlertCircle className="size-3.5 shrink-0" />
                  {invalid}
                </p>
              )}
              {f.key === "whatsapp" && (
                <p className="text-xs text-muted-foreground">
                  Incluí código de país y área, sin símbolos.
                </p>
              )}
            </div>
          );
        })}
      </div>
      <div className="flex items-start gap-2 rounded-xl bg-brand-soft p-3 text-xs text-brand-text">
        <Info className="size-4 shrink-0" />
        Solo se publican datos comerciales. No ingreses información personal de
        pacientes.
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
        <Button
          type="button"
          variant="outline"
          disabled={isLoading}
          onClick={reset}
          className="cursor-pointer gap-2 rounded-xl"
        >
          <RotateCcw className="size-4" />
          Restablecer
        </Button>
        <Button
          type="submit"
          disabled={isLoading || (!changed.length && !errors.name)}
          className="cursor-pointer gap-2 rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
        >
          {isLoading ? (
            <LoaderCircle className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}
