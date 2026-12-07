import { useState } from "react";
import {
  Hospital,
  Store,
  ExternalLink,
  RefreshCw,
  ImageIcon,
  MapPin,
  Clock,
  CalendarDays,
  Info,
} from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useMyProfile } from "@/features/users/hooks/useMyProfile";
import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";
import {
  useGetMyPharmacyCommercialQuery,
  type PharmacyOwner,
} from "@/features/pharmacies/myPharmacyApi";
import { PharmacyCommercialForm } from "@/features/pharmacies/components/PharmacyCommercialForm";
import { PharmacyBrandingForm } from "@/features/pharmacies/components/PharmacyBrandingForm";
import { PharmacyBrandImage } from "@/features/pharmacies/components/PharmacyBrandImage";
import { PharmacyWeeklyHoursForm } from "@/features/pharmacies/components/PharmacyWeeklyHoursForm";
import { PharmacySpecialHoursForm } from "@/features/pharmacies/components/PharmacySpecialHoursForm";
import { PharmacyLocationForm } from "@/features/pharmacies/components/PharmacyLocationForm";
function Workspace({ owner }: { owner: PharmacyOwner }) {
  const [tab, setTab] = useState<
    "general" | "images" | "hours" | "special" | "location"
  >("general");
  const query = useGetMyPharmacyCommercialQuery(owner, {
    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
    refetchOnReconnect: true,
  });
  const pharmacy = query.currentData;
  if (query.isError && !pharmacy)
    return (
      <div role="alert" className="rounded-2xl border bg-card p-6 text-center">
        <p>No pudimos cargar la información de la farmacia.</p>
        <Button
          type="button"
          variant="outline"
          onClick={() => void query.refetch()}
          className="mt-3 cursor-pointer gap-2 rounded-xl"
        >
          <RefreshCw className="size-4" />
          Reintentar
        </Button>
      </div>
    );
  if (!pharmacy) return <Skeleton className="h-96 rounded-2xl" />;
  return (
    <div className="space-y-5 min-w-0">
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div
          className={cn(
            "flex flex-col gap-4 bg-linear-to-br from-sky-50 to-cyan-100 p-4 sm:p-6 dark:from-slate-900 dark:to-cyan-950/60",
            pharmacy.coverUrl &&
              "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)] lg:items-center",
          )}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-4">
            <PharmacyBrandImage
              path={pharmacy.logoUrl}
              alt={`Logo de ${pharmacy.name}`}
              className="size-20 rounded-2xl border-2 border-background shadow-sm sm:size-24"
            />
            <div className="min-w-0 flex-1 basis-40">
              <h2 className="wrap-anywhere text-xl font-bold">
                {pharmacy.name || "Tu farmacia"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {pharmacy.address || "Dirección no informada"}
              </p>
            </div>
            <Button
              asChild
              variant="outline"
              className="cursor-pointer gap-2 rounded-xl"
            >
              <Link to={catalogRoutes.pharmacy(pharmacy.id)}>
                <ExternalLink className="size-4" />
                Ver perfil público
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              aria-label="Actualizar información"
              disabled={query.isFetching}
              onClick={() => void query.refetch()}
              className="cursor-pointer rounded-xl"
            >
              <RefreshCw
                className={cn("size-4", query.isFetching && "animate-spin")}
              />
            </Button>
          </div>
          {pharmacy.coverUrl && (
            <PharmacyBrandImage
              path={pharmacy.coverUrl}
              alt={`Portada de ${pharmacy.name}`}
              type="cover"
              className="order-first mx-auto aspect-video w-full max-w-80 rounded-xl border border-white/70 lg:order-0 lg:justify-self-end dark:border-white/10"
            />
          )}
        </div>
      </section>
      {query.isError && (
        <p role="alert" className="text-sm text-red-600 dark:text-red-400">
          No pudimos actualizar los datos. Reintentá con el botón de
          actualización.
        </p>
      )}
      <nav
        aria-label="Secciones de mi farmacia"
        className="flex flex-wrap gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm"
      >
        {(
          [
            { key: "general", label: "Información", icon: Store },
            { key: "images", label: "Imagen comercial", icon: ImageIcon },
            { key: "hours", label: "Horarios", icon: Clock },
            {
              key: "special",
              label: "Horarios especiales",
              icon: CalendarDays,
            },
            { key: "location", label: "Ubicación", icon: MapPin },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            aria-pressed={tab === item.key}
            onClick={() => setTab(item.key)}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium",
              tab === item.key
                ? "bg-brand-soft text-brand-text"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <item.icon className="size-4" />
            {item.label}
          </button>
        ))}
      </nav>
      {/* Keep the form mounted while switching tabs so drafts are not lost. */}
      <div hidden={tab !== "general"}>
        <PharmacyCommercialForm owner={owner} pharmacy={pharmacy} />
      </div>
      <div hidden={tab !== "images"}>
        <PharmacyBrandingForm owner={owner} pharmacy={pharmacy} />
      </div>
      <div hidden={tab !== "hours"}>
        <PharmacyWeeklyHoursForm
          owner={owner}
          pharmacy={pharmacy}
          refresh={async () => {
            await query.refetch().unwrap();
          }}
        />
      </div>
      <div hidden={tab !== "special"}>
        <PharmacySpecialHoursForm
          owner={owner}
          pharmacy={pharmacy}
          refresh={async () => {
            await query.refetch().unwrap();
          }}
        />
      </div>
      <div hidden={tab !== "location"}>
        <PharmacyLocationForm
          owner={owner}
          pharmacy={pharmacy}
          active={tab === "location"}
          refresh={async () => {
            await query.refetch().unwrap();
          }}
        />
      </div>
      <p className="flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="size-4 shrink-0" />
        Grupo de turno: {pharmacy.shiftCode || "Sin asignar"}. Los turnos
        oficiales los administra MediFind y tienen prioridad sobre los horarios
        comerciales.
      </p>
    </div>
  );
}
function Content() {
  const { profile, owner, isError, isFetching, refetch } = useMyProfile();
  return (
    <div className="mx-auto w-full max-w-450 min-w-0 space-y-6 pb-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-sky-200 bg-linear-to-br from-sky-50 via-sky-100 to-cyan-100 px-5 py-7 sm:px-9 sm:py-9 dark:border-sky-900 dark:from-slate-900 dark:via-sky-950 dark:to-cyan-950/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-700/20"
        />
        <div className="relative flex items-center justify-between gap-4">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-text dark:border-sky-800 dark:bg-slate-900/70">
              <Hospital className="size-3.5" />
              MI FARMACIA
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Tu farmacia,
              <span className="block text-brand-text">
                más cerca de tus clientes.
              </span>
            </h1>
            <p className="max-w-xl text-sm text-muted-foreground sm:text-base">
              Administrá la información comercial y personalizá tu presencia en
              MediFind.
            </p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            className="hidden w-32 shrink-0 text-sky-600 sm:block lg:w-44"
          >
            <circle cx="60" cy="60" r="56" fill="currentColor" opacity=".10" />
            <rect
              x="25"
              y="42"
              width="70"
              height="62"
              rx="5"
              fill="white"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M17 44L30 25H90L103 44Z"
              fill="currentColor"
              opacity=".75"
            />
            <rect
              x="42"
              y="8"
              width="36"
              height="27"
              rx="6"
              fill="white"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M60 14V29M52.5 21.5H67.5"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <rect
              x="33"
              y="55"
              width="24"
              height="23"
              rx="3"
              fill="#bae6fd"
              stroke="currentColor"
            />
            <rect
              x="64"
              y="55"
              width="23"
              height="49"
              rx="3"
              fill="#bae6fd"
              stroke="currentColor"
            />
          </svg>
        </div>
      </section>
      {isError ? (
        <div role="alert" className="rounded-2xl border bg-card p-6">
          <p>No pudimos consultar tu cuenta.</p>
          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="mt-3 cursor-pointer rounded-xl"
          >
            Reintentar
          </Button>
        </div>
      ) : !profile || !owner ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : !profile.pharmacyId ? (
        <div className="rounded-2xl border bg-card p-6 text-center">
          <Store className="mx-auto mb-3 size-8 text-brand-text" />
          <h2 className="font-semibold">No tenés una farmacia asignada</h2>
          <p className="text-sm text-muted-foreground">
            Contactá con un administrador para vincular tu cuenta.
          </p>
        </div>
      ) : (
        <Workspace
          key={`${owner.userId}:${owner.generation}:${profile.pharmacyId}`}
          owner={{ ...owner, pharmacyId: profile.pharmacyId }}
        />
      )}
    </div>
  );
}
export default function MyPharmacyPage() {
  const user = useAppSelector((s) => s.auth.session?.user);
  const generation = useAppSelector((s) => s.auth.generation);
  if (user?.role !== "PHARMACIST") return <Navigate to="/dashboard" replace />;
  return <Content key={`${user.id}:${generation}`} />;
}
