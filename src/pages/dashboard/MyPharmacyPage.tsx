import { Hospital, Store, ExternalLink, RefreshCw } from "lucide-react";

import { Link, Navigate } from "react-router-dom";

import { useAppSelector } from "@/app/hooks";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useMyProfile } from "@/features/users/hooks/useMyProfile";

import { catalogRoutes } from "@/features/catalog/utils/catalogRoutes";

function MyPharmacyContent() {
  const { profile, isError, isFetching, refetch } = useMyProfile();

  return (
    <div className="mx-auto w-full max-w-450 min-w-0 space-y-6 pb-8">
      {/* Header */}

      <section
        className="
          relative isolate overflow-hidden

          rounded-3xl border border-sky-200

          bg-linear-to-br
          from-sky-50 via-sky-100 to-cyan-100

          px-5 py-7 sm:px-9 sm:py-9

          dark:border-sky-900
          dark:from-slate-900
          dark:via-sky-950
          dark:to-cyan-950/60
        "
      >
        <div
          aria-hidden="true"
          className="
            pointer-events-none absolute
            -right-12 -top-24 size-72

            rounded-full bg-sky-300/40 blur-3xl
            dark:bg-sky-700/20
          "
        />

        <div className="relative space-y-3">
          <span
            className="
              inline-flex items-center gap-2

              rounded-full border border-sky-200
              bg-white/70 px-3 py-1

              text-xs font-semibold
              tracking-wide text-brand-text

              dark:border-sky-800
              dark:bg-slate-900/70
            "
          >
            <Hospital className="size-3.5" />
            MI FARMACIA
          </span>

          <h1
            className="
              text-3xl font-bold tracking-tight
              text-slate-900 sm:text-4xl

              dark:text-slate-100
            "
          >
            Tu farmacia,
            <span className="block text-brand-text">
              más cerca de tus clientes.
            </span>
          </h1>

          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
            Consultá la información de tu farmacia y su presencia dentro de
            MediFind.
          </p>
        </div>
      </section>

      {/* Pharmacy information */}

      {isError ? (
        <div className="space-y-4 rounded-2xl border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            No pudimos consultar tu farmacia.
          </p>

          <Button
            type="button"
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="cursor-pointer gap-2 rounded-xl"
          >
            <RefreshCw className="size-4" />
            Reintentar
          </Button>
        </div>
      ) : !profile ? (
        <Skeleton className="h-40 rounded-2xl" />
      ) : (
        <div
          className="
            flex flex-wrap items-center gap-4

            rounded-2xl border border-slate-200
            bg-white p-6 shadow-sm

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div
            className="
              flex size-14 shrink-0
              items-center justify-center

              rounded-2xl bg-brand-soft
              text-brand-text
            "
          >
            <Store className="size-7" />
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className="font-semibold">
              {profile.pharmacyId
                ? "Perfil público de tu farmacia"
                : "No tenés una farmacia asignada"}
            </h2>

            <p className="text-sm text-muted-foreground">
              {profile.pharmacyId
                ? "Consultá cómo se muestra tu farmacia a los clientes."
                : "Contactá con un administrador para vincular tu cuenta."}
            </p>
          </div>

          {profile.pharmacyId && (
            <Button
              asChild
              className="
                cursor-pointer gap-2 rounded-xl

                bg-brand text-brand-foreground

                hover:bg-brand-hover
              "
            >
              <Link to={catalogRoutes.pharmacy(profile.pharmacyId)}>
                Ver farmacia
                <ExternalLink className="size-4" />
              </Link>
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

export default function MyPharmacyPage() {
  const user = useAppSelector((state) => state.auth.session?.user);

  const generation = useAppSelector((state) => state.auth.generation);

  if (user?.role !== "PHARMACIST") {
    return <Navigate to="/dashboard" replace />;
  }

  return <MyPharmacyContent key={`${user.id}:${generation}`} />;
}
