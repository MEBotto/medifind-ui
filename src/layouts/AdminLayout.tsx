import { Navigate, NavLink, Outlet, useLocation, Link } from "react-router-dom";
import {
  Building2,
  ClipboardList,
  FlaskConical,
  Tags,
  Package,
  LayoutDashboard,
  ShieldCheck,
  Users,
  ArrowUpRight,
  UserRound,
} from "lucide-react";
import { useAppSelector } from "@/app/hooks";
import { PageLoader } from "@/components/common/PageLoader";
import ThemeToggle from "@/components/ui/theme-toggle";
import UserMenu from "@/components/layout/UserMenu";
import { cn } from "@/lib/utils";
import type { AdminOwner } from "@/features/admin/adminApi";
const menu = [
  { to: "/admin", title: "Resumen", icon: LayoutDashboard },
  { to: "/admin/users", title: "Usuarios", icon: Users },
  { to: "/admin/pharmacies", title: "Farmacias", icon: Building2 },
  { to: "/admin/catalog/products", title: "Productos", icon: Package },
  { to: "/admin/catalog/categories", title: "Categorías", icon: Tags },
  {
    to: "/admin/catalog/laboratories",
    title: "Laboratorios",
    icon: FlaskConical,
  },
  { to: "/admin/catalog/requests", title: "Solicitudes", icon: ClipboardList },
  { to: "/admin/account", title: "Mi cuenta", icon: UserRound },
];
export default function AdminLayout() {
  const { session, initialized, generation } = useAppSelector((s) => s.auth);
  const loc = useLocation();
  if (!initialized)
    return <PageLoader fullScreen label="Restaurando sesión…" />;
  if (!session)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: loc.pathname + loc.search + loc.hash }}
      />
    );
  if (session.user.role !== "ADMIN")
    return <Navigate to="/dashboard" replace />;
  const owner: AdminOwner = {
    userId: session.user.id,
    generation,
    role: "ADMIN",
  };
  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="border-b border-border bg-sidebar p-3 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:border-b-0 lg:border-r lg:p-4">
        <Link to="/admin" className="flex items-center gap-2 px-2 py-3">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-soft text-brand-text">
            <ShieldCheck className="size-6" />
          </span>
          <div>
            <p className="text-lg font-bold tracking-tight">MediFind</p>
            <p className="text-[10px] font-semibold tracking-widest text-brand-text">
              ADMINISTRACIÓN
            </p>
          </div>
        </Link>
        <nav
          aria-label="Administración"
          className="mt-2 flex flex-wrap gap-1 lg:flex-col"
        >
          {menu.map(({ to, title, icon: Icon }) => (
            <NavLink
              end={to === "/admin"}
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex flex-1 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-brand-soft hover:text-brand-text lg:flex-none",
                  isActive
                    ? "bg-brand-soft text-brand-text"
                    : "text-muted-foreground",
                )
              }
            >
              <Icon className="size-5 shrink-0" />
              {title}
            </NavLink>
          ))}
        </nav>
        <Link
          to="/dashboard"
          className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-muted-foreground hover:bg-brand-soft hover:text-brand-text lg:mt-auto"
        >
          <ArrowUpRight className="size-4" /> Ver sitio público
        </Link>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-2 border-b border-border bg-sidebar px-4 sm:px-6">
          <span className="flex items-center gap-2 text-sm font-semibold">
            <ShieldCheck className="size-4 text-brand-text" /> Panel
            administrativo
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <ThemeToggle />
            <UserMenu />
          </div>
        </header>
        <main
          className="min-w-0 p-3 sm:p-5 lg:p-6"
          key={`${owner.userId}:${owner.generation}`}
        >
          <Outlet context={owner} />
        </main>
      </div>
    </div>
  );
}
