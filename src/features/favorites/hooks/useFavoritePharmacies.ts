import { useMemo, useRef, useState } from "react";

import { useSelector } from "react-redux";

import { toast } from "sonner";

import { useAppDispatch } from "@/app/hooks";

import type { RootState } from "@/app/store";

import { useAuthDialog } from "@/features/auth/hooks/useAuthDialog";

import {
  favoritesApi,
  useGetFavoritesQuery,
  useAddFavoriteMutation,
  useDeleteFavoriteMutation,
} from "../favoritesApi";

import type { PharmacyCardData } from "@/features/pharmacies/types/pharmacy.types";

export function useFavoritePharmacies() {
  const dispatch = useAppDispatch();

  const { openAuthDialog } = useAuthDialog();

  const session = useSelector((state: RootState) => state.auth.session);

  const initialized = useSelector((state: RootState) => state.auth.initialized);

  const isAuthenticated = Boolean(session);

  const pendingRef = useRef(new Set<string>());

  const [pendingIds, setPendingIds] = useState<string[]>([]);

  // Get authenticated user favorites

  const {
    currentData: favorites,

    isLoading,
    isFetching,
    isError,

    refetch,
  } = useGetFavoritesQuery(undefined, {
    skip: !initialized || !isAuthenticated,

    refetchOnMountOrArgChange: true,
  });

  // Mutations

  const [addFavorite] = useAddFavoriteMutation();

  const [deleteFavorite] = useDeleteFavoriteMutation();

  // Index favorites by pharmacy ID

  const favoritesByPharmacy = useMemo(() => {
    const map = new Map<string, string>();

    if (!isAuthenticated) {
      return map;
    }

    for (const favorite of favorites ?? []) {
      if (favorite.active && favorite.pharmacy?.id) {
        map.set(favorite.pharmacy.id, favorite.id);
      }
    }

    return map;
  }, [favorites, isAuthenticated]);

  const favoriteIds = useMemo(
    () => Array.from(favoritesByPharmacy.keys()),
    [favoritesByPharmacy],
  );

  // Check favorite status

  const isFavorite = (pharmacyId: string) => {
    return favoritesByPharmacy.has(pharmacyId);
  };

  // Check pending mutation

  const isPending = (pharmacyId: string) => {
    return pendingIds.includes(pharmacyId);
  };

  // Adapt pharmacy to favorite status

  const withFavorite = (pharmacy: PharmacyCardData): PharmacyCardData => ({
    ...pharmacy,

    isFavorite: isFavorite(pharmacy.id),
  });

  // Toggle favorite

  const toggleFavorite = async (pharmacyId: string): Promise<boolean> => {
    if (!initialized) {
      return false;
    }

    // Guest user

    if (!isAuthenticated) {
      openAuthDialog({
        reason: "favorites",

        onSuccess: async () => {
          const request = dispatch(
            favoritesApi.endpoints.addFavorite.initiate(pharmacyId, {
              track: false,
            }),
          );

          try {
            await request.unwrap();

            toast.success("Farmacia agregada a favoritos");
          } catch {
            toast.error("No pudimos guardar la farmacia", {
              description:
                "Tu sesión está iniciada. Podés intentar agregarla nuevamente.",
            });
          }
        },
      });

      return false;
    }

    // Favorites must be loaded before toggling

    if (isLoading || isFetching) {
      return false;
    }

    if (isError || !favorites) {
      toast.error("No pudimos consultar tus favoritos");

      return false;
    }

    // Prevent duplicate mutations

    if (pendingRef.current.has(pharmacyId)) {
      return false;
    }

    pendingRef.current.add(pharmacyId);

    setPendingIds(Array.from(pendingRef.current));

    try {
      const favoriteId = favoritesByPharmacy.get(pharmacyId);

      if (favoriteId) {
        await deleteFavorite(favoriteId).unwrap();

        toast.success("Farmacia eliminada de favoritos");
      } else {
        await addFavorite(pharmacyId).unwrap();

        toast.success("Farmacia agregada a favoritos");
      }

      return true;
    } catch {
      toast.error("No pudimos actualizar tus favoritos", {
        description: "Intentá nuevamente en unos segundos.",
      });

      return false;
    } finally {
      pendingRef.current.delete(pharmacyId);

      setPendingIds(Array.from(pendingRef.current));
    }
  };

  return {
    favorites: isAuthenticated ? (favorites ?? []) : [],

    favoriteIds,

    favoritesCount: favoriteIds.length,

    isAuthenticated,

    isLoading: !initialized || (isAuthenticated && isLoading),

    isFetching: isAuthenticated && isFetching,

    isError: isAuthenticated && isError,

    isFavorite,
    isPending,
    withFavorite,
    toggleFavorite,
    refetch,
  };
}
