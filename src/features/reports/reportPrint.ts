import type { PharmacyReport } from "./reportTypes";
import {
  formatReportTimestamp,
  money,
  movementNames,
  number,
  percentage,
  shortDate,
  stateNames,
} from "./reportUtils";

// Report text originates in the API: escape all strings before inserting into HTML.
const esc = (value: string | number) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ] ?? char,
  );
const keys = [
  "pending",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
] as const;
const colors = ["#b45309", "#2563eb", "#0891b2", "#15803d", "#dc2626"];
const pct = (v: number, total: number) =>
  total ? `${number(percentage(v, total) ?? 0)}%` : "—";
const metric = (label: string, value: string, detail: string) =>
  `<div class="metric"><small>${esc(label)}</small><strong>${esc(value)}</strong><span>${esc(detail)}</span></div>`;
const empty = (text: string) => `<p class="empty">${esc(text)}</p>`;
function trend(report: PharmacyReport) {
  const data = report.series;
  if (!data.length || !report.current.total)
    return empty("No hay pedidos registrados en el período.");
  const max = Math.max(1, ...data.map((d) => d.total));
  const step = Math.max(1, Math.ceil(max / 4));
  const limit = Math.ceil(max / step) * step;
  const x = (i: number) =>
    50 + (data.length === 1 ? 460 : (i / (data.length - 1)) * 920);
  const y = (v: number) => 190 - (v / limit) * 158;
  const grid = Array.from({ length: limit / step + 1 }, (_, i) => i * step)
    .map(
      (v) =>
        `<path d="M50 ${y(v)}H970" stroke="#dbe5ec" stroke-dasharray="4 4"/><text x="42" y="${y(v) + 4}" text-anchor="end">${esc(number(v))}</text>`,
    )
    .join("");
  const every = Math.max(1, Math.ceil(data.length / 9));
  const labels = data
    .map((d, i) =>
      i % every === 0
        ? `<text x="${x(i)}" y="211" text-anchor="middle">${esc(shortDate(d.date))}</text>`
        : "",
    )
    .join("");
  const lines = (
    [
      ["total", "#1679ae"],
      ["delivered", "#15803d"],
      ["cancelled", "#dc2626"],
    ] as const
  )
    .map(
      ([key, color]) =>
        `<polyline points="${data.map((d, i) => `${x(i)},${y(d[key])}`).join(" ")}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round"/>${data.length === 1 ? `<circle cx="${x(0)}" cy="${y(data[0][key])}" r="4" fill="${color}"/>` : ""}`,
    )
    .join("");
  return `<svg viewBox="0 0 1000 223" class="trend-chart" role="img" aria-label="Evolución de pedidos">${grid}${labels}${lines}</svg><div class="legend"><span><i style="background:#1679ae"></i>Registrados</span><span><i style="background:#15803d"></i>Retirados</span><span><i style="background:#dc2626"></i>Cancelados</span></div>`;
}
function donut(report: PharmacyReport) {
  const { current } = report;
  if (!current.total) return empty("No hay pedidos para distribuir.");
  const circumference = 2 * Math.PI * 43;
  let offset = 0;
  const arcs = keys
    .map((key, i) => {
      const length = (current[key] / current.total) * circumference;
      const out = `<circle cx="60" cy="60" r="43" fill="none" stroke="${colors[i]}" stroke-width="17" stroke-dasharray="${length} ${circumference}" stroke-dashoffset="${-offset}" transform="rotate(-90 60 60)"/>`;
      offset += length;
      return current[key] ? out : "";
    })
    .join("");
  return `<div class="donut"><svg viewBox="0 0 120 120" aria-label="Distribución por estado" role="img">${arcs}<text x="60" y="60" text-anchor="middle" class="donut-total">${esc(number(current.total))}</text><text x="60" y="74" text-anchor="middle">Pedidos</text></svg><table><tbody>${keys.map((key, i) => `<tr><td><i style="background:${colors[i]}"></i>${esc(stateNames[key])}</td><td class="num">${esc(number(current[key]))}</td><td class="num">${esc(pct(current[key], current.total))}</td></tr>`).join("")}</tbody></table></div>`;
}
function ranking(report: PharmacyReport) {
  if (!report.products.length)
    return empty("No hay productos solicitados en el período.");
  const max = Math.max(1, ...report.products.map((p) => p.units));
  return `<table><thead><tr><th>Producto</th><th>Unidades</th><th>Pedidos</th></tr></thead><tbody>${report.products.map((p, i) => `<tr><td><div class="product">${i + 1}. ${esc(p.name)}</div><div class="track"><div style="width:${(p.units / max) * 100}%;background:#1679ae"></div></div></td><td class="num">${esc(number(p.units))}</td><td class="num">${esc(number(p.orders))}</td></tr>`).join("")}</tbody></table>`;
}
function inventoryChart(report: PharmacyReport) {
  const inventory = report.inventory;
  if (!inventory.active) return empty("No hay publicaciones activas.");
  const items = [
    { name: "Disponible", value: inventory.available, color: "#15803d" },
    { name: "Stock bajo", value: inventory.low, color: "#b45309" },
    { name: "Sin stock", value: inventory.out, color: "#dc2626" },
  ];
  return `<div class="track stacked">${items.map((s) => `<div style="width:${(s.value / inventory.active) * 100}%;background:${s.color}"></div>`).join("")}</div><table><tbody>${items.map((s) => `<tr><td><i style="background:${s.color}"></i>${s.name}</td><td class="num">${esc(number(s.value))}</td><td class="num">${esc(pct(s.value, inventory.active))}</td></tr>`).join("")}</tbody></table>`;
}
function movements(report: PharmacyReport) {
  if (!report.movements.length)
    return empty("No hay movimientos en el período.");
  const max = Math.max(
    1,
    ...report.movements.flatMap((m) => [m.incoming, m.outgoing]),
  );
  const sumIn = report.movements.reduce((a, m) => a + m.incoming, 0),
    sumOut = report.movements.reduce((a, m) => a + m.outgoing, 0);
  return `<p class="sub">Entradas: ${esc(number(sumIn))} unidades · Salidas: ${esc(number(sumOut))} unidades.</p><table><thead><tr><th>Motivo</th><th>Mov.</th><th>Entradas</th><th>Salidas</th></tr></thead><tbody>${report.movements.map((m) => `<tr><td>${esc(movementNames[m.kind] ?? m.kind)}</td><td class="num">${esc(number(m.count))}</td><td class="num bar-cell">${esc(number(m.incoming))}<div class="track"><div style="width:${(m.incoming / max) * 100}%;background:#15803d"></div></div></td><td class="num bar-cell">${esc(number(m.outgoing))}<div class="track"><div style="width:${(m.outgoing / max) * 100}%;background:#1679ae"></div></div></td></tr>`).join("")}</tbody></table>`;
}
const css = `@page{size:A4 landscape;margin:12mm}*{box-sizing:border-box}body{margin:0;color:#14283b;background:#fff;font:12px Arial,Helvetica,sans-serif;line-height:1.4;print-color-adjust:exact;-webkit-print-color-adjust:exact}h1,h2,p{margin:0}h1{font-size:25px;letter-spacing:-.6px}h2{font-size:14px;margin-bottom:4px}small,.sub,.muted{color:#53697b}.sub{font-size:11px;margin-bottom:9px}.brand{font-weight:700;color:#1679ae;font-size:15px;letter-spacing:.4px}.head{display:flex;justify-content:space-between;gap:14px;align-items:end;border-bottom:2px solid #1679ae;padding-bottom:9px;margin-bottom:14px}.head .right{text-align:right;font-size:11px;max-width:42%;overflow-wrap:anywhere}.head h1{overflow-wrap:anywhere}.page{break-after:page;page-break-after:always}.page:last-child{break-after:auto;page-break-after:auto}.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px;margin-bottom:12px}.metric{border:1px solid #d4e0e7;border-radius:7px;padding:10px;min-width:0;break-inside:avoid}.metric strong{display:block;font-size:21px;overflow-wrap:anywhere;color:#123c55;margin:5px 0}.metric span{font-size:10px;color:#53697b}.panel{border:1px solid #d4e0e7;border-radius:8px;padding:12px;min-width:0;margin-bottom:12px;break-inside:avoid}.cols{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}.cols.wide{grid-template-columns:1.35fr 1fr}.legend{display:flex;justify-content:center;flex-wrap:wrap;gap:12px;font-size:11px}.legend span{white-space:nowrap}i{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px}svg{display:block;width:100%;height:auto}svg text{font:11px Arial;fill:#53697b}.donut{display:grid;grid-template-columns:125px 1fr;align-items:center;gap:12px}.donut-total{font-size:19px;font-weight:bold;fill:#14283b}table{width:100%;border-collapse:collapse;font-size:11px;table-layout:auto}th{text-align:left;font-weight:600;color:#53697b;background:#f1f6f9}td,th{padding:6px 5px;border-bottom:1px solid #e0e9ee;overflow-wrap:anywhere}tr{break-inside:avoid}thead{display:table-header-group}.num{text-align:right;white-space:nowrap}.track{height:6px;background:#e4edf2;overflow:hidden;border-radius:5px;margin-top:4px}.track>div{height:100%}.stacked{display:flex;height:15px;margin:8px 0 12px}.bar-cell{width:24%}.product{overflow-wrap:anywhere}.empty{padding:25px 10px;text-align:center;color:#53697b;background:#f1f6f9;border-radius:6px}.foot{border-top:1px solid #d4e0e7;padding-top:7px;font-size:10px;color:#53697b;display:flex;justify-content:space-between;gap:12px}.note{font-size:10px;color:#53697b;margin:8px 0 0}.toolbar{position:sticky;top:0;padding:12px;background:#eaf6fc;display:flex;gap:10px;align-items:center;justify-content:center;border-bottom:1px solid #c3dbe9;z-index:2}.toolbar button{background:#1679ae;color:white;border:0;border-radius:6px;padding:9px 16px;cursor:pointer;font-weight:bold}@media screen{main{max-width:1050px;margin:auto;padding:24px}.page{margin-bottom:28px}}@media screen and (max-width:700px){main{padding:12px}.cols,.cols.wide{grid-template-columns:1fr}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.toolbar{flex-wrap:wrap;text-align:center}.head{align-items:start}.head .right{max-width:45%}.donut{grid-template-columns:100px 1fr}}@media print{.toolbar{display:none}main{padding:0}.page{margin:0}.head{margin-bottom:9px;padding-bottom:6px}.metrics{margin-bottom:8px}.metric{padding:7px}.metric strong{font-size:19px;margin:3px 0}.panel{padding:9px;margin-bottom:8px}.trend-chart{height:165px}.donut{grid-template-columns:105px 1fr}.sub{margin-bottom:6px}td,th{padding:4px 5px}.track{height:5px;margin-top:3px}.stacked{height:14px}.foot{padding-top:5px}}`;
export function buildReportPrintHtml(
  report: PharmacyReport,
  pharmacyName: string,
) {
  const { current, previous, inventory, preparation, period, previousPeriod } =
    report;
  const generated = formatReportTimestamp(report.generatedAt);
  const range = `${period.dateFrom} a ${period.dateTo}`;
  const head = (title: string) =>
    `<header class="head"><div><div class="brand">MediFind · Informes</div><h1>${esc(title)}</h1></div><div class="right"><strong>${esc(pharmacyName)}</strong><br>${esc(range)}<br>Generado: ${esc(generated)} (Argentina)</div></header>`;
  const foot = (section: string) =>
    `<footer class="foot"><span>Informe operativo · Importes estimados, no ingresos reales.</span><span>${esc(section)}</span></footer>`;
  const prep =
    preparation.averageMinutes === null
      ? "—"
      : `${number(preparation.averageMinutes)} min`;
  return `<!doctype html><html lang="es-AR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>MediFind - Informe ${esc(range)}</title><style>${css}</style></head><body><div class="toolbar"><button id="save-pdf" type="button">Imprimir / Guardar como PDF</button><span>Elegí Guardar como PDF en el diálogo de impresión.</span></div><main>
  <section class="page">${head("Resumen de pedidos")}<div class="metrics">${metric("Pedidos registrados", number(current.total), `${number(previous.total)} en el período anterior`)}${metric("Pedidos retirados", number(current.delivered), `${pct(current.delivered, current.total)} del total`)}${metric("Tasa de cancelación", pct(current.cancelled, current.total), `${number(current.cancelled)} cancelados`)}${metric("Subtotal estimado conocido", money(current.estimatedKnownSubtotal), `${number(current.ordersWithUnknownPrice)} con precios desconocidos`)}</div><div class="panel"><h2>Evolución de pedidos</h2><p class="sub">Fecha de registro · Agrupación: ${esc({ day: "Día", week: "Semana", month: "Mes" }[period.groupBy])}. Estado actual de los pedidos.</p>${trend(report)}</div><div class="cols wide"><div class="panel"><h2>Distribución por estado</h2>${donut(report)}</div><div class="panel"><h2>Comparación con el período anterior</h2><p class="sub">${esc(previousPeriod.dateFrom)} a ${esc(previousPeriod.dateTo)}</p><table><thead><tr><th>Indicador</th><th>Actual</th><th>Anterior</th></tr></thead><tbody>${[
    ["Registrados", number(current.total), number(previous.total)],
    ["Retirados", number(current.delivered), number(previous.delivered)],
    [
      "Cancelación",
      pct(current.cancelled, current.total),
      pct(previous.cancelled, previous.total),
    ],
    [
      "Subtotal estimado",
      money(current.estimatedKnownSubtotal),
      money(previous.estimatedKnownSubtotal),
    ],
  ]
    .map(
      (r) =>
        `<tr>${r.map((v, i) => `<td${i ? ' class="num"' : ""}>${esc(v)}</td>`).join("")}</tr>`,
    )
    .join("")}</tbody></table></div></div>${foot("Pedidos")}</section>
  <section class="page">${head("Demanda y rendimiento")}<div class="panel"><h2>Productos más solicitados</h2><p class="sub">Top 10 por unidades en pedidos no cancelados. No equivale a ventas efectivas.</p>${ranking(report)}</div><div class="metrics">${metric("Preparación promedio", prep, `${number(preparation.samples)} pedidos con tiempos registrados`)}${metric("Pedidos retirados", number(current.delivered), "Dentro del período seleccionado")}${metric("Sin estimación", number(current.ordersWithoutEstimate), "Pedidos sin estimación conocida")}${metric("Precios desconocidos", number(current.ordersWithUnknownPrice), "Pedidos con precios parciales o desconocidos")}</div><p class="note">El tiempo de preparación mide el intervalo entre En preparación y Listo, únicamente cuando ambas transiciones constan en auditoría.</p>${foot("Demanda")}</section>
  <section class="page">${head("Inventario y stock")}<div class="metrics">${metric("Publicaciones activas", number(inventory.active), `${number(inventory.inactive)} inactivas`)}${metric("Stock bajo", number(inventory.low), "Según el umbral configurado")}${metric("Sin stock", number(inventory.out), "Publicaciones activas sin unidades")}${metric("Unidades disponibles", number(inventory.units), "Existencias actuales")}</div><div class="cols"><div class="panel"><h2>Estado del inventario</h2><p class="sub">Fotografía actual, independiente de las fechas seleccionadas.</p>${inventoryChart(report)}</div><div class="panel"><h2>Movimientos de stock</h2><p class="sub">Movimientos del período. No representan ventas.</p>${movements(report)}</div></div>${foot("Inventario")}</section></main></body></html>`;
}
export function openReportPrint(report: PharmacyReport, pharmacyName: string) {
  const html = buildReportPrintHtml(report, pharmacyName);
  const preview = window.open("", "_blank");
  if (!preview) return false;
  preview.opener = null;
  preview.document.open();
  preview.document.write(html);
  preview.document.close();
  preview.document.getElementById("save-pdf")?.addEventListener("click", () => {
    preview.focus();
    preview.print();
  });
  preview.focus();
  return true;
}
