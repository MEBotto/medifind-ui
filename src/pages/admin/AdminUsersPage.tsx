import { ResetFiltersButton } from "@/components/common/filters/FilterControls";
import "@/components/common/filters/filter-controls.css";
import { UserDialog, type Mode } from "@/features/admin/UserDialog";
import { useDebouncedSearch } from "@/hooks/useDebouncedSearch";
import { useState } from "react";
import { useOutletContext, useSearchParams, Link } from "react-router-dom";
import {
  KeyRound,
  Pencil,
  RotateCcw,
  ShieldCheck,
  UserPlus,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  useAdminUsersQuery,
  type AdminOwner,
  type UserRole,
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
import { roleLabel, roleLabels } from "@/features/admin/adminPresentation";

export default function AdminUsersPage() {
  const owner = useOutletContext<AdminOwner>();
  const [params, setParams] = useSearchParams();
  const pharmacyId = params.get("pharmacyId") || undefined;
  const { search, setSearch, term, page, setPage, reset } =
    useDebouncedSearch();
  const [role, setRole] = useState<UserRole | "">("");
  const [active, setActive] = useState<"true" | "false" | "">("");
  const [limit, setLimit] = useState(10);
  const [mode, setMode] = useState<Mode | null>(null);
  const query = useAdminUsersQuery(
    {
      owner,
      page,
      limit,
      ...(term ? { search: term } : {}),
      ...(role ? { role } : {}),
      ...(active ? { active } : {}),
      ...(pharmacyId ? { pharmacyId } : {}),
    },
    { refetchOnMountOrArgChange: true },
  );
  const data = query.data;
  const actualPage = data?.page ?? page;
  return (
    <div className="mx-auto max-w-450 space-y-5">
      <AdminHeading
        label="ADMINISTRACIÓN · USUARIOS"
        title="Gestioná las cuentas."
        description="Creá administradores y farmacéuticos, administrá sus accesos y asigná cada profesional a una farmacia."
        action={
          <Button
            onClick={() => setMode({ kind: "create" })}
            className={primary}
          >
            <UserPlus className="size-4" /> Nuevo usuario
          </Button>
        }
      />
      <section className={panel}>
        <form
          className="mf-filter-bar mf-filter-row flex flex-wrap items-end gap-3"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <label className="min-w-0 flex-1 basis-56 space-y-1 text-sm font-medium">
            Buscar usuario
            <Input
              className={control}
              value={search}
              maxLength={150}
              placeholder="Nombre, usuario o correo…"
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className="space-y-1 text-sm font-medium">
            Rol
            <select
              className={cn(control, "block cursor-pointer")}
              value={role}
              onChange={(e) => {
                setRole(e.target.value as UserRole | "");
                setPage(1);
              }}
            >
              <option value="">Todos los roles</option>
              {Object.entries(roleLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm font-medium">
            Estado
            <select
              className={cn(control, "block cursor-pointer")}
              value={active}
              onChange={(e) => {
                setActive(e.target.value as typeof active);
                setPage(1);
              }}
            >
              <option value="">Todos</option>
              <option value="true">Activos</option>
              <option value="false">Inactivos</option>
            </select>
          </label>
          <ResetFiltersButton
            type="button"
            variant="outline"
            className={outline}
            onClick={() => {
              reset();
              setRole("");
              setActive("");
              setParams({});
            }}
          >
            <RotateCcw className="size-4" /> Restablecer filtros
          </ResetFiltersButton>
        </form>
        {pharmacyId && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-lg bg-brand-soft p-3 text-sm text-brand-text">
            <span>Personal de la farmacia seleccionada</span>
            <Button
              size="sm"
              type="button"
              variant="ghost"
              className={outline}
              onClick={() => {
                setParams({});
                setPage(1);
              }}
            >
              Quitar filtro
            </Button>
            <Link to="/admin/pharmacies" className="ml-auto underline">
              Ver farmacias
            </Link>
          </div>
        )}
      </section>
      {query.isError ? (
        <QueryError retry={() => void query.refetch()} />
      ) : !data ? (
        <Skeleton className="h-80 rounded-2xl" />
      ) : (
        <section className={cn(panel, "space-y-4")}>
          <div className="flex items-center gap-2 font-semibold">
            <Users className="size-5 text-brand-text" /> Usuarios{" "}
            <span className="ml-auto text-xs font-normal text-muted-foreground">
              {query.isFetching ? "Actualizando…" : `${data.total} resultados`}
            </span>
          </div>
          <div
            inert={query.isFetching}
            aria-busy={query.isFetching}
            className="overflow-x-auto catalog-scrollbar"
          >
            <table className="w-full min-w-[740px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  {["Usuario", "Rol", "Farmacia", "Estado", "Acciones"].map(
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
                {data.data.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-border/60 last:border-0 hover:bg-muted/50"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-soft font-semibold text-brand-text">
                          {user.username.slice(0, 2).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="font-semibold">
                            {[user.firstName, user.lastName]
                              .filter(Boolean)
                              .join(" ") || user.username}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {user.username} · {user.email ?? "Sin correo"}
                          </p>
                          {user.id === owner.userId && (
                            <span className="text-xs text-brand-text">
                              Tu cuenta
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-1 text-xs text-brand-text">
                        {user.role === "ADMIN" && (
                          <ShieldCheck className="size-3" />
                        )}
                        {roleLabel(user.role)}
                      </span>
                    </td>
                    <td className="p-3">{user.pharmacyName ?? "—"}</td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "rounded-full px-2 py-1 text-xs font-medium",
                          user.active
                            ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        {user.active ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2 whitespace-nowrap">
                        {user.id === owner.userId ? (
                          <Link
                            className="text-brand-text underline"
                            to="/admin/account"
                          >
                            Mi cuenta
                          </Link>
                        ) : (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className={outline}
                              onClick={() => setMode({ kind: "access", user })}
                            >
                              <Pencil className="size-3.5" /> Acceso
                            </Button>
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              className={outline}
                              aria-label={`Restablecer contraseña de ${user.username}`}
                              title="Restablecer contraseña"
                              onClick={() =>
                                setMode({ kind: "password", user })
                              }
                            >
                              <KeyRound className="size-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!data.data.length && (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No encontramos usuarios con estos filtros.
              </p>
            )}
          </div>
          <Pager
            page={actualPage}
            total={data.total}
            totalPages={data.totalPages}
            limit={limit}
            onPage={(v) => {
              if (!query.isFetching) setPage(v);
            }}
            onLimit={(v) => {
              setLimit(v);
              setPage(1);
            }}
          />
          {actualPage > Math.max(1, data.totalPages) && (
            <Button
              variant="outline"
              className={outline}
              onClick={() => setPage(Math.max(1, data.totalPages))}
            >
              Volver a una página disponible
            </Button>
          )}
        </section>
      )}
      {mode && (
        <UserDialog
          key={
            mode.kind === "create" ? "create" : `${mode.kind}:${mode.user.id}`
          }
          owner={owner}
          mode={mode}
          defaultPharmacy={pharmacyId}
          close={() => setMode(null)}
        />
      )}
    </div>
  );
}
