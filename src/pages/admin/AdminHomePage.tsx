import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight,
  Building2,
  ShieldCheck,
  UserRound,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  useAdminUsersQuery,
  useAdminPharmaciesQuery,
  type AdminOwner,
} from "@/features/admin/adminApi";
import { AdminHeading, outline, panel } from "@/features/admin/AdminShared";
export default function AdminHomePage() {
  const owner = useOutletContext<AdminOwner>();
  const options = { refetchOnMountOrArgChange: true };
  const pharmacies = useAdminPharmaciesQuery(
    { owner, page: 1, limit: 1 },
    options,
  );
  const users = useAdminUsersQuery({ owner, page: 1, limit: 1 }, options);
  const pharmacists = useAdminUsersQuery(
    { owner, page: 1, limit: 1, role: "PHARMACIST", active: "true" },
    options,
  );
  const admins = useAdminUsersQuery(
    { owner, page: 1, limit: 1, role: "ADMIN", active: "true" },
    options,
  );
  const stats = [
    { title: "Farmacias registradas", q: pharmacies, icon: Building2 },
    { title: "Usuarios registrados", q: users, icon: Users },
    { title: "Farmacéuticos activos", q: pharmacists, icon: UserRound },
    { title: "Administradores activos", q: admins, icon: ShieldCheck },
  ];
  return (
    <div className="mx-auto max-w-450 space-y-5">
      <AdminHeading
        label="PANEL ADMINISTRATIVO"
        title="Administrá MediFind."
        description="Gestioná los establecimientos y las cuentas del personal desde un espacio centralizado."
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map(({ title, q, icon: Icon }) => (
          <section key={title} className={panel}>
            <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>{title}</span>
              <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-text">
                <Icon className="size-5" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-bold tabular-nums">
              {q.isError
                ? "—"
                : (q.currentData?.total.toLocaleString("es-AR") ?? "…")}
            </p>
            {q.isError && (
              <Button
                size="sm"
                variant="outline"
                className={outline}
                onClick={() => void q.refetch()}
              >
                Reintentar
              </Button>
            )}
          </section>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {[
          {
            title: "Usuarios",
            description:
              "Creá administradores y farmacéuticos, configurá el acceso y gestioná las sesiones mediante cambios de seguridad.",
            to: "/admin/users",
            icon: Users,
          },
          {
            title: "Farmacias",
            description:
              "Registrá establecimientos, actualizá sus datos y consultá su personal asociado.",
            to: "/admin/pharmacies",
            icon: Building2,
          },
        ].map(({ title, description, to, icon: Icon }) => (
          <section key={to} className={panel}>
            <div className="flex items-center gap-3">
              <span className="grid size-12 place-items-center rounded-2xl bg-brand-soft text-brand-text">
                <Icon />
              </span>
              <h2 className="text-lg font-semibold">{title}</h2>
            </div>
            <p className="my-4 text-sm text-muted-foreground">{description}</p>
            <Button asChild variant="outline" className={outline}>
              <Link to={to}>
                Administrar {title.toLowerCase()}
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </section>
        ))}
      </div>
    </div>
  );
}
