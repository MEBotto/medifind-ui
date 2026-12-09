import type { InventoryProduct } from "@/features/inventory/inventoryApi";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  RefreshCw,
  Store,
  Package,
  ClipboardList,
  History,
} from "lucide-react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyProfile } from "@/features/users/hooks/useMyProfile";
import { InventoryHeader } from "@/features/inventory/components/InventoryHeader";
import { StockMovementsContent } from "@/features/inventory/components/StockMovementsContent";
import { InventoryContent } from "@/features/inventory/components/InventoryContent";

import { CatalogRequestsContent } from "@/features/catalog/components/CatalogRequestsContent";
import type { CatalogRequestType } from "@/features/catalog/catalogRequestsApi";
import type { InventoryOwner } from "@/features/inventory/inventoryApi";

function InventoryWorkspace({ owner }: { owner: InventoryOwner }) {
  const [tab, setTab] = useState<"inventory" | "requests" | "movements">(
    "inventory",
  );
  const [requestType, setRequestType] = useState<CatalogRequestType | null>(
    null,
  );
  const [initialProduct, setInitialProduct] = useState<InventoryProduct | null>(
    null,
  );
  function openRequest(type: CatalogRequestType) {
    setInitialProduct(null);
    setTab("requests");
    setRequestType(type);
  }
  return (
    <div className="min-w-0 space-y-5">
      <nav
        aria-label="Secciones de mis productos"
        className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        {(
          [
            { value: "inventory", label: "Inventario", icon: Package },
            {
              value: "requests",
              label: "Mis solicitudes",
              icon: ClipboardList,
            },
            { value: "movements", label: "Movimientos", icon: History },
          ] as const
        ).map((item) => (
          <button
            key={item.value}
            type="button"
            aria-pressed={tab === item.value}
            onClick={() => {
              if (item.value !== tab) setInitialProduct(null);
              setTab(item.value);
            }}
            className={cn(
              "flex cursor-pointer items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition-colors",
              tab === item.value
                ? "bg-brand-soft text-brand-text"
                : "text-muted-foreground hover:bg-slate-100 hover:text-foreground dark:hover:bg-slate-800",
            )}
          >
            <item.icon className="size-4" />
            {item.label}
          </button>
        ))}
      </nav>
      {tab === "inventory" ? (
        <InventoryContent
          owner={owner}
          onRequestProduct={() => openRequest("PRODUCT")}
          initialProduct={initialProduct}
          onInitialProductConsumed={() => setInitialProduct(null)}
        />
      ) : tab === "movements" ? (
        <StockMovementsContent owner={owner} />
      ) : (
        <CatalogRequestsContent
          owner={owner}
          requestType={requestType}
          onRequest={openRequest}
          onClose={() => setRequestType(null)}
          onUseExisting={(product) => {
            setInitialProduct(product);
            setRequestType(null);
            setTab("inventory");
          }}
        />
      )}
    </div>
  );
}

const emptyClass =
  "flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-200 bg-white p-6 text-center dark:border-slate-800 dark:bg-slate-900";

function MyProductsContainer() {
  const { profile, owner, isError, isFetching, refetch } = useMyProfile();
  return (
    <div className="mx-auto w-full max-w-450 min-w-0 space-y-6 pb-8">
      <InventoryHeader />
      {isError ? (
        <div role="alert" className={emptyClass}>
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
            className="cursor-pointer gap-2 rounded-xl"
          >
            <RefreshCw
              className={isFetching ? "size-4 animate-spin" : "size-4"}
            />{" "}
            Reintentar
          </Button>
        </div>
      ) : !profile || !owner ? (
        <div className="space-y-5" aria-busy="true">
          <Skeleton className="h-32 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : profile.role !== "PHARMACIST" ? (
        <Navigate to="/dashboard" replace />
      ) : !profile.pharmacyId ? (
        <div className={emptyClass}>
          <div className="flex size-16 items-center justify-center rounded-full bg-brand-soft text-brand-text">
            <Store className="size-8" />
          </div>
          <h3 className="font-semibold">No tenés una farmacia asignada</h3>
          <p className="max-w-md text-sm text-muted-foreground">
            Contactá con un administrador para asociar tu cuenta a una farmacia.
          </p>
        </div>
      ) : (
        <InventoryWorkspace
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

export default function MyProductsPage() {
  const user = useAppSelector((state) => state.auth.session?.user);
  const generation = useAppSelector((state) => state.auth.generation);
  if (user?.role !== "PHARMACIST") return <Navigate to="/dashboard" replace />;
  return <MyProductsContainer key={`${user.id}:${generation}`} />;
}
