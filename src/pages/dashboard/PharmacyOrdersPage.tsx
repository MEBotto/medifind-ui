import { AlertCircle, Store, RefreshCw } from "lucide-react";

import { Navigate } from "react-router-dom";

import { useAppSelector } from "@/app/hooks";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import { useMyProfile } from "@/features/users/hooks/useMyProfile";

import { PharmacyOrdersHeader } from "@/features/pharmacyOrders/components/PharmacyOrdersHeader";

import { PharmacyOrdersContent } from "@/features/pharmacyOrders/components/PharmacyOrdersContent";

function PharmacyOrdersContainer() {
  const { profile, owner, isError, isFetching, refetch } = useMyProfile();

  return (
    <div
      className="
        mx-auto w-full max-w-450
        min-w-0 space-y-6 pb-8
      "
    >
      <PharmacyOrdersHeader />

      {isError ? (
        <div
          role="alert"
          className="
            flex min-h-64 flex-col
            items-center justify-center gap-4

            rounded-2xl border border-dashed
            border-slate-200 bg-white
            p-6 text-center

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <AlertCircle className="size-8 text-destructive" />

          <h3 className="font-semibold">No pudimos consultar tu farmacia</h3>

          <p className="text-sm text-muted-foreground">
            Intentá actualizar la información de tu cuenta.
          </p>

          <Button
            type="button"
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="
              cursor-pointer gap-2 rounded-xl

              hover:bg-brand-soft
              hover:text-brand-text
            "
          >
            <RefreshCw
              className={isFetching ? "size-4 animate-spin" : "size-4"}
            />
            Reintentar
          </Button>
        </div>
      ) : !profile || !owner ? (
        <div className="space-y-5" aria-busy="true">
          <Skeleton className="h-20 rounded-2xl" />

          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : profile.role !== "PHARMACIST" ? (
        <Navigate to="/dashboard" replace />
      ) : !profile.pharmacyId ? (
        <div
          className="
            flex min-h-64 flex-col
            items-center justify-center gap-4

            rounded-2xl border border-dashed
            border-slate-200 bg-white
            p-6 text-center

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div
            className="
              flex size-16 items-center
              justify-center rounded-full

              bg-brand-soft text-brand-text
            "
          >
            <Store className="size-8" />
          </div>

          <div className="max-w-md space-y-2">
            <h3 className="font-semibold">No tenés una farmacia asignada</h3>

            <p className="text-sm text-muted-foreground">
              Contactá con un administrador para asociar tu cuenta a una
              farmacia.
            </p>
          </div>
        </div>
      ) : (
        <PharmacyOrdersContent
          key={`${owner.userId}:${owner.generation}:${profile.pharmacyId}`}
          owner={{
            userId: owner.userId,
            generation: owner.generation,
            pharmacyId: profile.pharmacyId,
          }}
        />
      )}
    </div>
  );
}

export default function PharmacyOrdersPage() {
  const user = useAppSelector((state) => state.auth.session?.user);

  const generation = useAppSelector((state) => state.auth.generation);

  if (user?.role !== "PHARMACIST") {
    return <Navigate to="/dashboard" replace />;
  }

  return <PharmacyOrdersContainer key={`${user.id}:${generation}`} />;
}
