export interface PharmacyCardData {
  id: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  lat?: number | null;
  lng?: number | null;
  distanceKm?: number | null;
  isOpen?: boolean | null;
  hoursLabel?: string | null;
  rating?: number | null;
  isFavorite?: boolean;
}
