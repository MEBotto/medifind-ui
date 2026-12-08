import { ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { useDebouncedSearch } from "@/hooks/useDebouncedSearch";
import { useState, useId, useRef, type FormEvent } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Building2,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Users,
} from "lucide-react";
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
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { Pharmacy } from "@/features/pharmacies/pharmacyApi";
import {
  useAdminUsersQuery,
  useAdminPharmaciesQuery,
  useAdminSavePharmacyMutation,
  type AdminOwner,
} from "@/features/admin/adminApi";
import {
  AdminHeading,
  Pager,
  QueryError,
  control,
  outline,
  panel,
  primary,
} from "@/features/admin/AdminShared";
import { UserDialog, type Mode } from "@/features/admin/UserDialog";
import { adminError } from "@/features/admin/adminPresentation";

function PharmacyDialog({
  owner,
  pharmacy,
  close,
}: {
  owner: AdminOwner;
  pharmacy: Pharmacy | null;
  close: () => void;
}) {
  const id = useId();
  const [draft, setDraft] = useState({
    name: pharmacy?.name ?? "",
    adress: pharmacy?.adress ?? "",
    phone: pharmacy?.phone ?? "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [save, { isLoading }] = useAdminSavePharmacyMutation();
  const lock = useRef(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current) return;
    const invalid: Record<string, string> = {};
    const name = draft.name.trim(),
      adress = draft.adress.trim(),
      phone = draft.phone.trim();
    if (!name || name.length > 200)
      invalid.name = "Ingresá un nombre de hasta 200 caracteres.";
    if (!adress || adress.length > 500)
      invalid.adress = "Ingresá una dirección de hasta 500 caracteres.";
    if (phone && !/^\d{1,15}$/.test(phone))
      invalid.phone = "Ingresá hasta 15 dígitos, sin espacios.";
    setErrors(invalid);
    setError("");
    if (Object.keys(invalid).length) return;
    lock.current = true;
    try {
      await save({
        owner,
        id: pharmacy?.id,
        body: { name, adress, phone: phone || null },
      }).unwrap();
      toast.success(pharmacy ? "Farmacia actualizada." : "Farmacia creada.");
      close();
    } catch (err) {
      setError(adminError(err));
    } finally {
      lock.current = false;
    }
  }
  const fields = [
    {
      key: "name",
      label: "Nombre comercial *",
      placeholder: "Ej. Farmacia Central",
      max: 200,
    },
    {
      key: "adress",
      label: "Dirección *",
      placeholder: "Ej. Mitre 123, San Nicolás",
      max: 500,
    },
    {
      key: "phone",
      label: "Teléfono",
      placeholder: "Ej. 543361234567",
      max: 15,
    },
  ] as const;
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && !lock.current) close();
      }}
    >
      <DialogContent
        showCloseButton={!isLoading}
        className="rounded-2xl sm:max-w-lg"
        onEscapeKeyDown={(e) => {
          if (lock.current) e.preventDefault();
        }}
        onPointerDownOutside={(e) => {
          if (lock.current) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {pharmacy ? "Editar farmacia" : "Nueva farmacia"}
          </DialogTitle>
          <DialogDescription>
            Registrá los datos básicos. Los horarios y la imagen comercial se
            pueden completar desde Mi farmacia.
          </DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={submit} className="space-y-4">
          {fields.map((f) => (
            <div key={f.key} className="space-y-1">
              <label htmlFor={`${id}-${f.key}`} className="text-sm font-medium">
                {f.label}
              </label>
              <Input
                id={`${id}-${f.key}`}
                value={draft[f.key]}
                maxLength={f.max}
                inputMode={f.key === "phone" ? "numeric" : "text"}
                disabled={isLoading}
                onChange={(e) =>
                  setDraft((v) => ({ ...v, [f.key]: e.target.value }))
                }
                placeholder={f.placeholder}
                aria-invalid={!!errors[f.key]}
                className={cn(control, errors[f.key] && "border-red-500")}
              />
              {errors[f.key] && (
                <p className="text-xs text-red-600 dark:text-red-400">
                  {errors[f.key]}
                </p>
              )}
            </div>
          ))}
          {error && (
            <p
              role="alert"
              className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400"
            >
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className={outline}
              disabled={isLoading}
              onClick={close}
            >
              Cancelar
            </Button>
            <Button type="submit" className={primary} disabled={isLoading}>
              {isLoading ? "Guardando…" : "Guardar farmacia"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export default function AdminPharmaciesPage() {
  const owner = useOutletContext<AdminOwner>();
  const { search, setSearch, term, page, setPage, reset } =
    useDebouncedSearch();
  const [limit, setLimit] = useState(10);
  const [personnel, setPersonnel] = useState<Pharmacy | null>(null);
  const [dialog, setDialog] = useState<{ pharmacy: Pharmacy | null } | null>(
    null,
  );
  const q = useAdminPharmaciesQuery(
    { owner, page, limit, ...(term ? { search: term } : {}) },
    { refetchOnMountOrArgChange: true },
  );
  const data = q.data;
  return (
    <div className="mx-auto max-w-450 space-y-5">
      <AdminHeading
        label="ADMINISTRACIÓN · FARMACIAS"
        title="Gestioná la red de farmacias."
        description="Registrá establecimientos, actualizá su información y gestioná el personal vinculado."
        action={
          <Button
            className={primary}
            onClick={() => setDialog({ pharmacy: null })}
          >
            <Plus className="size-4" /> Nueva farmacia
          </Button>
        }
      />
      <section className={panel}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
          }}
          className="mf-filter-bar mf-filter-row flex flex-wrap items-end gap-2"
        >
          <label className="min-w-0 flex-1 basis-52 space-y-1 text-sm font-medium">
            Buscar farmacia
            <Input
              className={control}
              maxLength={100}
              value={search}
              placeholder="Nombre o dirección…"
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <ResetFiltersButton
            type="button"
            variant="outline"
            className={outline}
            onClick={() => {
              reset();
            }}
          >
            <RotateCcw className="size-4" /> Restablecer filtros
          </ResetFiltersButton>
        </form>
      </section>
      {q.isError ? (
        <QueryError retry={() => void q.refetch()} />
      ) : !data ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <section className={cn(panel, "space-y-4")}>
          <div className="flex items-center gap-2 font-semibold">
            <Building2 className="size-5 text-brand-text" /> Farmacias
            <span className="ml-auto text-xs font-normal text-muted-foreground">
              {q.isFetching ? "Actualizando…" : `${data.total} resultados`}
            </span>
          </div>
          <div
            inert={q.isFetching}
            aria-busy={q.isFetching}
            className="overflow-x-auto catalog-scrollbar"
          >
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  {["Farmacia", "Teléfono", "Grupo de turno", "Acciones"].map(
                    (t) => (
                      <th
                        key={t}
                        className={cn(
                          "p-3 font-medium",
                          t === "Acciones" &&
                            "w-px whitespace-nowrap text-right",
                        )}
                      >
                        {t}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {data.data.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/50"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-text">
                          <Building2 className="size-5" />
                        </span>
                        <div>
                          <p className="font-semibold">
                            {p.name ?? "Farmacia"}
                          </p>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3" />
                            {p.adress ?? "Sin dirección"}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-3">{p.phone ?? "—"}</td>
                    <td className="p-3">{p.shift?.code ?? "Sin asignar"}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2 whitespace-nowrap">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className={outline}
                          onClick={() => setDialog({ pharmacy: p })}
                        >
                          <Pencil className="size-3.5" /> Editar
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className={outline}
                          onClick={() => setPersonnel(p)}
                        >
                          <Users className="size-3.5" /> Personal
                        </Button>
                        <Button
                          asChild
                          variant="outline"
                          size="icon-sm"
                          className={outline}
                        >
                          <Link
                            aria-label={`Ver perfil público de ${p.name ?? "farmacia"}`}
                            to={`/dashboard/pharmacies/${encodeURIComponent(p.id)}`}
                          >
                            <ExternalLink className="size-4" />
                          </Link>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.data.length && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No encontramos farmacias.
              </p>
            )}
          </div>
          <Pager
            page={data.page}
            total={data.total}
            totalPages={data.totalPages}
            limit={limit}
            onPage={(v) => {
              if (!q.isFetching) setPage(v);
            }}
            onLimit={(v) => {
              setLimit(v);
              setPage(1);
            }}
          />
        </section>
      )}
      {personnel && (
        <PersonnelDialog
          owner={owner}
          pharmacy={personnel}
          close={() => setPersonnel(null)}
        />
      )}
      {dialog && (
        <PharmacyDialog
          owner={owner}
          pharmacy={dialog.pharmacy}
          close={() => setDialog(null)}
        />
      )}
    </div>
  );
}

function PersonnelDialog({
  owner,
  pharmacy,
  close,
}: {
  owner: AdminOwner;
  pharmacy: Pharmacy;
  close: () => void;
}) {
  const { search, setSearch, term, page, setPage, reset } =
    useDebouncedSearch();
  const [limit, setLimit] = useState(10);
  const [mode, setMode] = useState<Mode | null>(null);
  const q = useAdminUsersQuery({
    owner,
    page,
    limit,
    role: "PHARMACIST",
    pharmacyId: pharmacy.id,
    ...(term ? { search: term } : {}),
  });
  const data = q.currentData;
  if (mode)
    return (
      <UserDialog
        owner={owner}
        mode={mode}
        defaultPharmacy={pharmacy.id}
        pharmacistOnly={mode.kind === "create"}
        close={() => setMode(null)}
      />
    );
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Personal de la farmacia</DialogTitle>
          <DialogDescription>{pharmacy.name}</DialogDescription>
        </DialogHeader>
        <div className="mf-filter-bar mf-filter-row flex flex-wrap gap-2">
          <Input
            className="min-w-0 flex-1"
            aria-label="Buscar personal"
            placeholder="Nombre, usuario o correo…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <ResetFiltersButton variant="outline" onClick={reset}>
            <RotateCcw className="size-4" /> Restablecer filtros
          </ResetFiltersButton>
        </div>
        {q.isError ? (
          <QueryError retry={() => void q.refetch()} />
        ) : !data ? (
          <Skeleton className="h-32" />
        ) : (
          <>
            <p className="text-sm text-muted-foreground">
              {data.total} farmacéuticos
            </p>
            <div className="divide-y divide-border">
              {data.data.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-wrap items-center gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">
                      {[user.firstName, user.lastName]
                        .filter(Boolean)
                        .join(" ") || user.username}
                    </p>
                    <p className="break-all text-xs text-muted-foreground">
                      {user.email ?? user.username}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "text-xs",
                      user.active
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-muted-foreground",
                    )}
                  >
                    {user.active ? "Activo" : "Inactivo"}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setMode({ kind: "access", user })}
                  >
                    Acceso
                  </Button>
                </div>
              ))}
              {!data.data.length && (
                <p className="py-5 text-center text-sm text-muted-foreground">
                  No encontramos personal vinculado.
                </p>
              )}
            </div>
            <Pager
              page={data.page}
              total={data.total}
              totalPages={data.totalPages}
              limit={limit}
              onPage={setPage}
              onLimit={(v) => {
                setLimit(v);
                setPage(1);
              }}
            />
          </>
        )}
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={close}>
            Cerrar
          </Button>
          <Button
            className={primary}
            onClick={() => setMode({ kind: "create" })}
          >
            <Plus className="size-4" /> Nuevo farmacéutico
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
