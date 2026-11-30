const currencyFormatter = new Intl.NumberFormat("es-AR", {
  style: "currency",
  currency: "ARS",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const distanceFormatter = new Intl.NumberFormat("es-AR", {
  maximumFractionDigits: 1,
});

export function formatPrice(price: number | string | null | undefined): string {
  if (
    price === null ||
    price === undefined ||
    (typeof price === "string" && price.trim() === "")
  ) {
    return "Consultar precio";
  }

  const value = Number(price);

  if (!Number.isFinite(value) || value < 0) {
    return "Consultar precio";
  }

  return currencyFormatter.format(value);
}

export function formatPriceFromCents(cents: number): string {
  return formatPrice(cents / 100);
}

export function formatDistance(
  distanceKm: number | null | undefined,
): string | null {
  if (
    distanceKm === null ||
    distanceKm === undefined ||
    !Number.isFinite(distanceKm) ||
    distanceKm < 0
  ) {
    return null;
  }

  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }

  return `${distanceFormatter.format(distanceKm)} km`;
}
