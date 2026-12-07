import type { WeeklyInterval } from "../pharmacyApi";
import type { SpecialHours } from "../myPharmacyApi";
export interface PharmacyCardData {
  id: string;
  name: string;
  address?: string | null;
  phone?: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  description?: string | null;
  commercialEmail?: string | null;
  whatsapp?: string | null;
  website?: string | null;
  lat?: number | null;
  lng?: number | null;
  distanceKm?: number | null;
  isOpen?: boolean | null;
  onDuty?: boolean;
  open24Hours?: boolean;
  weeklyHours?: WeeklyInterval[];
  specialHours?: SpecialHours[];
  hoursLabel?: string | null;
  rating?: number | null;
  isFavorite?: boolean;
  productsCount?: number;
}
