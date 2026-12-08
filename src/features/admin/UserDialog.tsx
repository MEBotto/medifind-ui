import { useId, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  useAdminCreateUserMutation,
  useAdminResetPasswordMutation,
  useAdminUpdateAccessMutation,
  type AdminOwner,
  type AdminUser,
  type UserRole,
} from "./adminApi";
import { PharmacyPicker, control, outline, primary } from "./AdminShared";
import { adminError, roleLabel, validPassword } from "./adminPresentation";
export type Mode =
  | { kind: "create" }
  | { kind: "access" | "password"; user: AdminUser };
export function UserDialog({
  owner,
  mode,
  close,
  defaultPharmacy,
  pharmacistOnly = false,
}: {
  owner: AdminOwner;
  mode: Mode;
  close: () => void;
  defaultPharmacy?: string;
  pharmacistOnly?: boolean;
}) {
  const id = useId();
  const user = mode.kind === "create" ? null : mode.user;
  const [role, setRole] = useState<UserRole>(
    user?.role === "ADMIN" || user?.role === "CUSTOMER"
      ? user.role
      : "PHARMACIST",
  );
  const [pharmacy, setPharmacy] = useState(
    user?.pharmacyId ?? (mode.kind === "create" ? (defaultPharmacy ?? "") : ""),
  );
  const [active, setActive] = useState(user?.active ?? true);
  const [draft, setDraft] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState("");
  const [create, created] = useAdminCreateUserMutation();
  const [update, updated] = useAdminUpdateAccessMutation();
  const [reset, resetting] = useAdminResetPasswordMutation();
  const busy = created.isLoading || updated.isLoading || resetting.isLoading;
  const lock = useRef(false);
  const knownStaff = user?.role === "ADMIN" || user?.role === "PHARMACIST";
  const needsPassword = mode.kind !== "access";
  const needsPharmacy =
    (mode.kind === "create" || (mode.kind === "access" && knownStaff)) &&
    role === "PHARMACIST";
  function changeRole(next: UserRole) {
    setRole(next);
    if (next !== "PHARMACIST") setPharmacy("");
  }
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (lock.current || busy) return;
    const invalid: Record<string, string> = {};
    if (mode.kind === "create") {
      if (draft.username.trim().length < 3)
        invalid.username = "Ingresá al menos 3 caracteres.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim()))
        invalid.email = "Ingresá un correo válido.";
      if (draft.firstName.trim().length < 2)
        invalid.firstName = "Ingresá el nombre.";
      if (draft.lastName.trim().length < 2)
        invalid.lastName = "Ingresá el apellido.";
    }
    if (needsPassword) {
      if (!validPassword(draft.password))
        invalid.password = "Usá al menos 12 caracteres y hasta 72 bytes.";
      if (draft.password !== draft.confirm)
        invalid.confirm = "Las contraseñas no coinciden.";
    }
    if (needsPharmacy && !pharmacy)
      invalid.pharmacy = "Seleccioná una farmacia.";
    setErrors(invalid);
    setServerError("");
    if (Object.keys(invalid).length) return;
    lock.current = true;
    try {
      if (mode.kind === "create")
        await create({
          owner,
          body: {
            username: draft.username.trim(),
            email: draft.email.trim(),
            firstName: draft.firstName.trim(),
            lastName: draft.lastName.trim(),
            password: draft.password,
            roleCode: role,
            pharmacyId: role === "PHARMACIST" ? pharmacy : null,
          },
        }).unwrap();
      else if (mode.kind === "access")
        await update({
          owner,
          id: mode.user.id,
          body: {
            active,
            ...(knownStaff
              ? {
                  roleCode: role,
                  pharmacyId: role === "PHARMACIST" ? pharmacy : null,
                }
              : {}),
          },
        }).unwrap();
      else
        await reset({
          owner,
          id: mode.user.id,
          password: draft.password,
        }).unwrap();
      toast.success(
        mode.kind === "create"
          ? "Usuario creado."
          : mode.kind === "access"
            ? "Acceso actualizado."
            : "Contraseña restablecida.",
      );
      close();
    } catch (error) {
      setServerError(adminError(error));
    } finally {
      lock.current = false;
    }
  }
  function field(
    key: keyof typeof draft,
    label: string,
    type = "text",
    placeholder = "",
  ) {
    return (
      <div className="space-y-1">
        <label htmlFor={`${id}-${key}`} className="text-sm font-medium">
          {label}
        </label>
        <Input
          id={`${id}-${key}`}
          type={type}
          autoComplete={
            type === "password"
              ? "new-password"
              : key === "email"
                ? "email"
                : "off"
          }
          value={draft[key]}
          onChange={(e) => setDraft((v) => ({ ...v, [key]: e.target.value }))}
          disabled={busy}
          aria-invalid={!!errors[key]}
          className={cn(control, "w-full", errors[key] && "border-red-500")}
          placeholder={placeholder}
        />
        {errors[key] && (
          <p className="text-xs text-red-600 dark:text-red-400">
            {errors[key]}
          </p>
        )}
      </div>
    );
  }
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v && !lock.current) close();
      }}
    >
      <DialogContent
        showCloseButton={!busy}
        className="max-h-[90dvh] overflow-y-auto rounded-2xl sm:max-w-xl catalog-scrollbar"
        onEscapeKeyDown={(e) => {
          if (lock.current) e.preventDefault();
        }}
        onPointerDownOutside={(e) => {
          if (lock.current) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle>
            {mode.kind === "create"
              ? "Crear usuario"
              : mode.kind === "access"
                ? "Gestionar acceso"
                : "Restablecer contraseña"}
          </DialogTitle>
          <DialogDescription>
            {user
              ? `${user.username} · ${roleLabel(user.role)}`
              : "Creá una cuenta y configurá sus permisos de acceso."}
          </DialogDescription>
        </DialogHeader>
        <form noValidate className="space-y-4" onSubmit={submit}>
          {mode.kind === "create" && (
            <div className="grid gap-3 sm:grid-cols-2">
              {field("firstName", "Nombre *", "text", "Ej. Ana")}
              {field("lastName", "Apellido *", "text", "Ej. Pérez")}
              {field("username", "Usuario *", "text", "Ej. ana.perez")}
              {field(
                "email",
                "Correo electrónico *",
                "email",
                "Ej. ana@farmacia.com",
              )}
            </div>
          )}
          {mode.kind !== "password" && (
            <>
              <div className="space-y-1">
                <label htmlFor={`${id}-role`} className="text-sm font-medium">
                  Rol
                </label>
                <select
                  id={`${id}-role`}
                  className={cn(control, "w-full cursor-pointer")}
                  value={
                    knownStaff || mode.kind === "create"
                      ? role
                      : (user?.role ?? "")
                  }
                  disabled={
                    busy ||
                    pharmacistOnly ||
                    (mode.kind === "access" && !knownStaff)
                  }
                  onChange={(e) => changeRole(e.target.value as UserRole)}
                >
                  {(mode.kind === "create"
                    ? pharmacistOnly
                      ? ["PHARMACIST"]
                      : ["ADMIN", "PHARMACIST", "CUSTOMER"]
                    : knownStaff
                      ? ["ADMIN", "PHARMACIST"]
                      : [user?.role ?? ""]
                  ).map((r) => (
                    <option key={r} value={r}>
                      {roleLabel(r)}
                    </option>
                  ))}
                </select>
              </div>
              {needsPharmacy && (
                <>
                  <PharmacyPicker
                    owner={owner}
                    value={pharmacy}
                    onChange={setPharmacy}
                    disabled={busy || pharmacistOnly}
                  />
                  {errors.pharmacy && (
                    <p className="text-xs text-red-600 dark:text-red-400">
                      {errors.pharmacy}
                    </p>
                  )}
                </>
              )}
              {mode.kind === "access" && (
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3">
                  <input
                    type="checkbox"
                    className="mt-1 size-4 accent-brand"
                    checked={active}
                    disabled={busy}
                    onChange={(e) => setActive(e.target.checked)}
                  />
                  <span>
                    <span className="block font-medium text-sm">
                      Cuenta activa
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Al desactivarla se bloquea el ingreso y se conserva el
                      historial.
                    </span>
                  </span>
                </label>
              )}
            </>
          )}
          {needsPassword && (
            <>
              {field(
                "password",
                "Contraseña nueva *",
                "password",
                "Mínimo 12 caracteres",
              )}
              {field(
                "confirm",
                "Confirmar contraseña *",
                "password",
                "Repetir contraseña",
              )}
            </>
          )}
          <div className="rounded-xl bg-brand-soft p-3 text-xs text-brand-text">
            {mode.kind === "create"
              ? "Compartí la contraseña inicial por un canal seguro. La cuenta podrá cambiarla desde Mi cuenta."
              : "Los cambios de acceso y contraseña revocan las sesiones activas. El usuario deberá iniciar sesión nuevamente."}
          </div>
          {serverError && (
            <p
              role="alert"
              className="rounded-xl bg-red-500/10 p-3 text-sm text-red-600 dark:text-red-400"
            >
              {serverError}
            </p>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={close}
              className={outline}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={busy} className={primary}>
              {busy
                ? "Guardando…"
                : mode.kind === "create"
                  ? "Crear usuario"
                  : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
