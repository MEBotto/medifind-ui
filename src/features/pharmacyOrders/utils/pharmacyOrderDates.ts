import type {
  PharmacyOrderDateFilter,
  PharmacyOrderDatePeriod,
} from "../types/pharmacyOrder.types";

export function toCalendarDate(date: Date): string {
  const year = date.getFullYear();

  const month = String(date.getMonth() + 1).padStart(2, "0");

  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function getPharmacyOrderDateFilter(
  period: PharmacyOrderDatePeriod,
): PharmacyOrderDateFilter {
  if (period === "all" || period === "custom") {
    return { period };
  }

  const today = new Date();

  const from = new Date(today);

  if (period === "week") {
    from.setDate(from.getDate() - 6);
  }

  if (period === "month") {
    from.setDate(from.getDate() - 29);
  }

  return {
    period,
    dateFrom: toCalendarDate(from),
    dateTo: toCalendarDate(today),
  };
}

export function getDateFilterLabel(
  filter: PharmacyOrderDateFilter,
): string | undefined {
  switch (filter.period) {
    case "all":
      return undefined;

    case "today":
      return "Hoy";

    case "week":
      return "Últimos 7 días";

    case "month":
      return "Últimos 30 días";

    case "custom":
      if (filter.dateFrom && filter.dateTo) {
        const format = (date: string) => date.split("-").reverse().join("/");

        return `${format(filter.dateFrom)} - ${format(filter.dateTo)}`;
      }

      return undefined;
  }
}
