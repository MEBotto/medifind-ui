import type {
  PharmacyReport,
  ReportPeriod,
  ReportSummary,
} from "./reportTypes";
const DAY = 86400000;
export const reportTimeZone = "America/Argentina/Buenos_Aires";
export function formatReportTimestamp(value: string | Date) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (!Number.isFinite(date.getTime())) return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: reportTimeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).format(date);
}
export function todayArgentina(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: reportTimeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}
export function presetPeriod(
  days: number,
  today = todayArgentina(),
): ReportPeriod {
  return {
    dateFrom: new Date(Date.parse(today) - (days - 1) * DAY)
      .toISOString()
      .slice(0, 10),
    dateTo: today,
    groupBy: days > 90 ? "month" : days > 31 ? "week" : "day",
  };
}
export function validPeriod(period: ReportPeriod, today = todayArgentina()) {
  const valid = (value: string) =>
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(Date.parse(value)).toISOString().slice(0, 10) === value;
  if (!valid(period.dateFrom) || !valid(period.dateTo)) return false;
  const days =
    (Date.parse(period.dateTo) - Date.parse(period.dateFrom)) / DAY + 1;
  return (
    days >= 1 &&
    days <= 366 &&
    period.dateTo <= today &&
    period.dateFrom >= "2000-01-01"
  );
}
export function percentage(value: number, total: number) {
  return total ? (value / total) * 100 : null;
}
export function changePercentage(value: number, previous: number) {
  return previous ? ((value - previous) / previous) * 100 : null;
}
export const number = (v: number) =>
  new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 }).format(v);
export const money = (v: string | null) =>
  v === null
    ? "—"
    : new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
      }).format(Number(v));
export const shortDate = (date: string) =>
  date.slice(8, 10) + "/" + date.slice(5, 7);
export const stateNames = {
  pending: "Pendientes",
  preparing: "En preparación",
  ready: "Listos",
  delivered: "Retirados",
  cancelled: "Cancelados",
} as const;
export const movementNames: Record<string, string> = {
  OPENING: "Apertura",
  INITIAL: "Inicial",
  RESTOCK: "Reposición",
  RESERVATION: "Reserva",
  CANCELLATION: "Cancelación",
  ADJUSTMENT: "Ajuste",
  DAMAGED: "Dañados",
  EXPIRED: "Vencidos",
  OTHER: "Otros",
};
// Escape untrusted catalog names before exporting to spreadsheet applications.
export function csvCell(value: string | number | null) {
  let text =
    value === null
      ? ""
      : typeof value === "number"
        ? String(value).replace(".", ",")
        : value;
  if (typeof value === "string" && /^[\s]*[=+\-@\t\r\n]/.test(value))
    text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
export function reportCsv(report: PharmacyReport) {
  const rows: (string | number | null)[][] = [
    ["MediFind - Informe operativo"],
    ["Desde", report.period.dateFrom, "Hasta", report.period.dateTo],
    [
      "Comparación desde",
      report.previousPeriod.dateFrom,
      "Hasta",
      report.previousPeriod.dateTo,
    ],
    ["Generado (Argentina)", formatReportTimestamp(report.generatedAt)],
    ["Generado (UTC)", report.generatedAt],
    ["Indicador", "Período", "Anterior"],
    ["Pedidos", report.current.total, report.previous.total],
    ...Object.entries(stateNames).map(([key, label]) => [
      label,
      report.current[key as keyof ReportSummary] as number,
      report.previous[key as keyof ReportSummary] as number,
    ]),
    [
      "Subtotal estimado conocido (ARS, no ingresos)",
      report.current.estimatedKnownSubtotal?.replace(".", ",") ?? null,
      report.previous.estimatedKnownSubtotal?.replace(".", ",") ?? null,
    ],
    [
      "Pedidos con precio desconocido",
      report.current.ordersWithUnknownPrice,
      report.previous.ordersWithUnknownPrice,
    ],
    [
      "Pedidos sin estimación",
      report.current.ordersWithoutEstimate,
      report.previous.ordersWithoutEstimate,
    ],
    ["Preparación promedio (min)", report.preparation.averageMinutes],
    ["Muestras de preparación", report.preparation.samples],
    [],
    [
      "Fecha",
      "Total",
      "Pendientes",
      "Preparación",
      "Listos",
      "Retirados",
      "Cancelados",
    ],
    ...report.series.map((s) => [
      s.date,
      s.total,
      s.pending,
      s.preparing,
      s.ready,
      s.delivered,
      s.cancelled,
    ]),
    [],
    ["Top productos no cancelados", "Unidades", "Pedidos"],
    ...report.products.map((p) => [p.name, p.units, p.orders]),
    [],
    ["Inventario actual (no histórico)"],
    ["Activos", report.inventory.active],
    ["Inactivos", report.inventory.inactive],
    ["Disponibles", report.inventory.available],
    ["Stock bajo", report.inventory.low],
    ["Sin stock", report.inventory.out],
    ["Unidades activas", report.inventory.units],
    [],
    ["Movimientos del período", "Cantidad", "Entradas", "Salidas"],
    ...report.movements.map((m) => [
      movementNames[m.kind] ?? m.kind,
      m.count,
      m.incoming,
      m.outgoing,
    ]),
  ];
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(";")).join("\r\n");
}
export function downloadReport(report: PharmacyReport) {
  const url = URL.createObjectURL(
    new Blob([reportCsv(report)], { type: "text/csv;charset=utf-8" }),
  );
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `medifind-informe-${report.period.dateFrom}-${report.period.dateTo}.csv`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
