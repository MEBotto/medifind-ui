import type {
  PublicPharmacy,
  PublicPharmacyDetail,
} from "../publicPharmacyApi";
import type { PharmacyCardData } from "../types/pharmacy.types";
export function mapPublicPharmacy(
  pharmacy: PublicPharmacy | PublicPharmacyDetail,
): PharmacyCardData {
  return {
    id: pharmacy.id,
    name: pharmacy.name,
    address: pharmacy.address,
    phone: pharmacy.phone,
    logoUrl: pharmacy.logoUrl,
    coverUrl: pharmacy.coverUrl,
    lat: pharmacy.lat,
    lng: pharmacy.lng,
    distanceKm: pharmacy.distanceKm ?? null,
    isOpen: pharmacy.isOpen,
    onDuty: pharmacy.onDuty,
    open24Hours: pharmacy.open24Hours,
    weeklyHours: pharmacy.weeklyHours,
    hoursLabel: pharmacy.onDuty
      ? "Farmacia de turno"
      : pharmacy.open24Hours
        ? "Abierta las 24 horas"
        : null,
    ...("productsCount" in pharmacy
      ? {
          productsCount: pharmacy.productsCount,
          description: pharmacy.description,
          commercialEmail: pharmacy.commercialEmail,
          whatsapp: pharmacy.whatsapp,
          website: pharmacy.website,
        }
      : {}),
  };
}
