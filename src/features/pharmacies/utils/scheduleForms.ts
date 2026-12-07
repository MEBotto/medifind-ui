import type {
  SpecialHours,
  SpecialInterval,
  WeeklySchedule,
} from "../myPharmacyApi";
import type { WeeklyInterval } from "../pharmacyApi";
export const WEEKDAYS = [
  "Lunes",
  "Martes",
  "Miércoles",
  "Jueves",
  "Viernes",
  "Sábado",
  "Domingo",
] as const;
const hhmm = /^([01]\d|2[0-3]):[0-5]\d$/;
const minute = (s: string) =>
  Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
export function argentinaDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}
export function validDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < "1900-01-01") return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}
export function sortWeekly(rows: WeeklyInterval[]) {
  return [...rows].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.opensAt.localeCompare(b.opensAt),
  );
}
export function normalizeWeekly(value: WeeklySchedule): WeeklySchedule {
  return {
    open24Hours: value.open24Hours,
    weeklyHours: sortWeekly(value.weeklyHours),
  };
}
export function weeklyErrors(rows: WeeklyInterval[]): Record<number, string> {
  const errors: Record<number, string> = {};
  const spans: { start: number; end: number; index: number }[] = [];
  rows.forEach((row, index) => {
    if (
      !hhmm.test(row.opensAt) ||
      !hhmm.test(row.closesAt) ||
      row.opensAt === row.closesAt
    ) {
      errors[index] = "Ingresá horarios válidos y distintos.";
      return;
    }
    const start = (row.dayOfWeek - 1) * 1440 + minute(row.opensAt);
    let end = (row.dayOfWeek - 1) * 1440 + minute(row.closesAt);
    if (end < start) end += 1440;
    spans.push({ start, end: Math.min(end, 10080), index });
    if (end > 10080) spans.push({ start: 0, end: end - 10080, index });
  });
  for (let i = 0; i < spans.length; i++)
    for (let j = i + 1; j < spans.length; j++) {
      const a = spans[i],
        b = spans[j];
      if (a.start < b.end && b.start < a.end && a.index !== b.index) {
        errors[a.index] = errors[b.index] =
          "Esta franja se superpone con otra.";
      }
    }
  return errors;
}
export function specialIntervalErrors(
  rows: SpecialInterval[],
): Record<number, string> {
  const errors: Record<number, string> = {};
  rows.forEach((r, i) => {
    if (
      !hhmm.test(r.opensAt) ||
      !(hhmm.test(r.closesAt) || r.closesAt === "24:00") ||
      r.opensAt >= r.closesAt
    )
      errors[i] = "La apertura debe ser anterior al cierre (mismo día).";
  });
  for (let i = 0; i < rows.length; i++)
    for (let j = i + 1; j < rows.length; j++)
      if (
        !errors[i] &&
        !errors[j] &&
        rows[i].opensAt < rows[j].closesAt &&
        rows[j].opensAt < rows[i].closesAt
      )
        errors[i] = errors[j] = "Las franjas se superponen.";
  return errors;
}
export function normalizeSpecial(rows: SpecialHours[]) {
  return [...rows]
    .map((row) => ({
      ...row,
      intervals: row.open24Hours
        ? []
        : [...row.intervals].sort((a, b) => a.opensAt.localeCompare(b.opensAt)),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
export function parseCoordinates(
  lat: string,
  lng: string,
): { lat: number | null; lng: number | null } | null {
  if (!lat.trim() && !lng.trim()) return { lat: null, lng: null };
  const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
  if (!decimal.test(lat.trim()) || !decimal.test(lng.trim())) return null;
  const a = Number(lat),
    b = Number(lng);
  if (
    !Number.isFinite(a) ||
    !Number.isFinite(b) ||
    Math.abs(a) > 90 ||
    Math.abs(b) > 180
  )
    return null;
  return { lat: Math.round(a * 1e6) / 1e6, lng: Math.round(b * 1e6) / 1e6 };
}
