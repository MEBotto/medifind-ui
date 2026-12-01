import { Heart, AlertCircle, RefreshCw } from "lucide-react";

import { useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";

import { PharmacyCard } from "@/features/pharmacies/components/PharmacyCard";

import { PharmacyCardSkeleton } from "@/features/pharmacies/components/PharmacyCardSkeleton";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

import { useFavoritePharmacies } from "../hooks/useFavoritePharmacies";

interface FavoritePharmaciesProps {
  searchTerm?: string;

  showHeader?: boolean;

  onViewAll?: () => void;
}

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function parseCoordinate(
  value: string | number | null | undefined,
): number | null {
  if (value == null || String(value).trim() === "") {
    return null;
  }

  const coordinate = Number(value);

  return Number.isFinite(coordinate) ? coordinate : null;
}

export function FavoritePharmacies({
  searchTerm = "",
  showHeader = true,
  onViewAll,
}: FavoritePharmaciesProps) {
  const navigate = useNavigate();

  const {
    favorites,
    favoritesCount,
    isAuthenticated,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useFavoritePharmacies();

  const normalizedSearch = normalizeText(searchTerm);

  const pharmacies = favorites
    .flatMap((favorite): PharmacyCardData[] => {
      const pharmacy = favorite.pharmacy;

      if (!favorite.active || !pharmacy) {
        return [];
      }

      return [
        {
          id: pharmacy.id,

          name: pharmacy.name ?? "Farmacia",

          address: pharmacy.adress,

          phone: pharmacy.phone,

          lat: parseCoordinate(pharmacy.lat),

          lng: parseCoordinate(pharmacy.lng),

          weeklyHours: pharmacy.weeklyHours,

          open24Hours: pharmacy.open24Hours,

          hoursLabel: pharmacy.open24Hours ? "Abierta las 24 horas" : null,

          isFavorite: true,
        },
      ];
    })
    .filter((pharmacy) => {
      if (!normalizedSearch) {
        return true;
      }

      const name = normalizeText(pharmacy.name);

      const address = normalizeText(pharmacy.address ?? "");

      return (
        name.includes(normalizedSearch) || address.includes(normalizedSearch)
      );
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"));

  const handlePharmacySelect = (pharmacy: PharmacyCardData) => {
    navigate(`/dashboard/pharmacies/${encodeURIComponent(pharmacy.id)}`);
  };

  const handleViewAll = () => {
    if (onViewAll) {
      onViewAll();
      return;
    }

    navigate("/dashboard/pharmacies");
  };

  if (!isAuthenticated) {
    return (
      <div
        className="
          flex min-h-56 flex-col items-center
          justify-center gap-3 rounded-2xl
          border border-dashed border-border
          bg-card p-6 text-center
        "
      >
        <Heart className="size-9 text-muted-foreground" />

        <h3 className="font-semibold">Iniciá sesión para ver tus favoritos</h3>

        <p className="text-sm text-muted-foreground">
          Guardá tus farmacias habituales y accedé a ellas desde tu cuenta.
        </p>
      </div>
    );
  }

  return (
    <section className="min-w-0 space-y-5" aria-busy={isLoading || isFetching}>
      {showHeader && (
        <header className="space-y-1">
          <div className="flex items-center gap-2">
            <Heart className="size-5 text-rose-500" />

            <h2 className="text-xl font-semibold">Mis farmacias favoritas</h2>
          </div>

          <p className="text-sm text-muted-foreground">
            {favoritesCount}{" "}
            {favoritesCount === 1 ? "farmacia guardada" : "farmacias guardadas"}
          </p>
        </header>
      )}

      {isLoading ? (
        <div
          className="
            grid grid-cols-1 gap-4
            sm:grid-cols-2
            xl:grid-cols-3
            2xl:grid-cols-4
          "
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <PharmacyCardSkeleton key={index} />
          ))}
        </div>
      ) : isError ? (
        <div
          role="alert"
          className="
            flex min-h-56 flex-col
            items-center justify-center gap-3
            rounded-2xl border border-border
            bg-card p-6 text-center
          "
        >
          <AlertCircle className="size-8 text-destructive" />

          <h3 className="font-semibold">No pudimos cargar tus favoritos</h3>

          <p className="text-sm text-muted-foreground">
            Intentá nuevamente en unos segundos.
          </p>

          <Button
            variant="outline"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="cursor-pointer gap-2"
          >
            <RefreshCw className="size-4" />
            Reintentar
          </Button>
        </div>
      ) : pharmacies.length > 0 ? (
        <div
          className="
            grid grid-cols-1 gap-4
            sm:grid-cols-2
            xl:grid-cols-3
            2xl:grid-cols-4
          "
        >
          {pharmacies.map((pharmacy) => (
            <PharmacyCard
              key={pharmacy.id}
              pharmacy={pharmacy}
              onClick={handlePharmacySelect}
              showRating={false}
            />
          ))}
        </div>
      ) : (
        <div
          className="
            flex min-h-64 flex-col
            items-center justify-center gap-4
            rounded-2xl border border-dashed
            border-border bg-card p-8
            text-center
          "
        >
          <div
            className="
              flex size-16 items-center
              justify-center rounded-2xl
              bg-rose-50 text-rose-500
              dark:bg-rose-950/40
            "
          >
            <Heart className="size-8" strokeWidth={1.5} />
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-semibold">
              {normalizedSearch
                ? "No encontramos coincidencias"
                : "Todavía no tenés favoritos"}
            </h3>

            <p className="text-sm text-muted-foreground">
              {normalizedSearch
                ? "Probá buscando otro nombre o dirección."
                : "Guardá las farmacias que más utilizás para encontrarlas fácilmente."}
            </p>
          </div>

          {!normalizedSearch && (
            <Button
              onClick={handleViewAll}
              className="
                cursor-pointer rounded-xl
                bg-brand text-brand-foreground
                hover:bg-brand-hover
              "
            >
              Explorar farmacias
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
