import type { ReactNode } from "react";
import {
  ShoppingCart,
  PackageCheck,
  CircleX,
  Wallet,
  Clock,
  Boxes,
  AlertTriangle,
  PackageOpen,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Info,
  type LucideIcon,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PharmacyReport, ReportSummary } from "./reportTypes";
import {
  changePercentage,
  money,
  movementNames,
  number,
  percentage,
  shortDate,
  stateNames,
} from "./reportUtils";

const stateKeys = [
  "pending",
  "preparing",
  "ready",
  "delivered",
  "cancelled",
] as const;
const stateColors = ["#d97706", "#3b82f6", "#06b6d4", "#16a34a", "#dc2626"];
const tooltipStyle = {
  backgroundColor: "var(--popover)",
  border: "1px solid var(--border)",
  borderRadius: 12,
  color: "var(--popover-foreground)",
  fontSize: 12,
};
const axis = { fill: "var(--muted-foreground)", fontSize: 11 };
function Panel({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
        {description}
      </p>
      <div className="mt-5 min-w-0">{children}</div>
    </section>
  );
}
function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground">
      <BarChart3 className="size-8 opacity-60" />
      {children}
    </div>
  );
}
function Metric({
  icon: Icon,
  label,
  value,
  detail,
  previous,
  current,
  inverse = false,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail: string;
  previous?: number;
  current?: number;
  inverse?: boolean;
}) {
  const change =
    previous !== undefined && current !== undefined
      ? changePercentage(current, previous)
      : null;
  const good = change !== null && (inverse ? change < 0 : change > 0);
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-2 wrap-break-word text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">
        {value}
      </p>
      <p className="mt-2 text-xs text-muted-foreground">{detail}</p>
      {previous !== undefined && (
        <p
          className={`mt-2 flex items-center gap-1 text-xs ${change === null || change === 0 ? "text-muted-foreground" : good ? "text-emerald-700 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}
        >
          {change !== null &&
            change !== 0 &&
            (change > 0 ? (
              <ArrowUpRight className="size-3.5" />
            ) : (
              <ArrowDownRight className="size-3.5" />
            ))}
          {change === null
            ? "Sin base de comparación"
            : `${change > 0 ? "+" : ""}${number(change)}% vs. período anterior`}
        </p>
      )}
    </div>
  );
}
function StateLegend({ summary }: { summary: ReportSummary }) {
  return (
    <div className="space-y-2">
      {stateKeys.map((key, i) => (
        <div key={key} className="flex items-center gap-2 text-sm">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ background: stateColors[i] }}
          />
          <span className="min-w-0 flex-1 text-muted-foreground">
            {stateNames[key]}
          </span>
          <span className="font-semibold tabular-nums">
            {number(summary[key])}
          </span>
          <span className="w-12 text-right text-xs text-muted-foreground tabular-nums">
            {number(percentage(summary[key], summary.total) ?? 0)}%
          </span>
        </div>
      ))}
    </div>
  );
}
export function ReportDashboard({ report }: { report: PharmacyReport }) {
  const {
    current,
    previous,
    inventory,
    preparation,
    series,
    movements,
    products,
  } = report;
  const cancelledRate = percentage(current.cancelled, current.total);
  const status = stateKeys
    .map((key, i) => ({
      name: stateNames[key],
      value: current[key],
      color: stateColors[i],
    }))
    .filter((s) => s.value > 0);
  const stock = [
    { name: "Disponible", value: inventory.available, color: "#16a34a" },
    { name: "Stock bajo", value: inventory.low, color: "#d97706" },
    { name: "Sin stock", value: inventory.out, color: "#dc2626" },
  ];
  const movementData = movements.map((m) => ({
    ...m,
    label: movementNames[m.kind] ?? m.kind,
  }));
  const incoming = movements.reduce((sum, m) => sum + m.incoming, 0);
  const outgoing = movements.reduce((sum, m) => sum + m.outgoing, 0);
  const maxUnits = Math.max(1, ...products.map((p) => p.units));
  return (
    <div className="space-y-5">
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={ShoppingCart}
          label="Pedidos registrados"
          value={number(current.total)}
          detail={`${number(current.pending + current.preparing + current.ready)} pendientes de retiro o preparación`}
          current={current.total}
          previous={previous.total}
        />
        <Metric
          icon={PackageCheck}
          label="Pedidos retirados"
          value={number(current.delivered)}
          detail={`${number(percentage(current.delivered, current.total) ?? 0)}% de los pedidos del período`}
          current={current.delivered}
          previous={previous.delivered}
        />
        <Metric
          icon={CircleX}
          label="Tasa de cancelación"
          value={cancelledRate === null ? "—" : `${number(cancelledRate)}%`}
          detail={`${number(current.cancelled)} pedidos cancelados`}
          current={cancelledRate ?? undefined}
          previous={percentage(previous.cancelled, previous.total) ?? undefined}
          inverse
        />
        <Metric
          icon={Wallet}
          label="Subtotal estimado conocido"
          value={money(current.estimatedKnownSubtotal)}
          detail={`${number(current.ordersWithUnknownPrice)} con precios desconocidos · no representa ingresos`}
        />
      </div>
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Panel
          title="Evolución de pedidos"
          description="Pedidos registrados en el período, clasificados según su estado actual. Incluye días sin pedidos."
        >
          {current.total === 0 ? (
            <Empty>No hay pedidos registrados en estas fechas.</Empty>
          ) : (
            <div className="h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <AreaChart
                  data={series}
                  margin={{ left: -14, right: 8, top: 8, bottom: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="4 4"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    tickFormatter={shortDate}
                    tick={axis}
                    minTickGap={24}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={axis}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    labelFormatter={(v) => String(v)}
                    contentStyle={tooltipStyle}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Area
                    type="linear"
                    dataKey="total"
                    name="Registrados"
                    stroke="#0284c7"
                    fill="#0284c7"
                    fillOpacity={0.13}
                    strokeWidth={2}
                  />
                  <Area
                    type="linear"
                    dataKey="delivered"
                    name="Retirados"
                    stroke="#16a34a"
                    fill="#16a34a"
                    fillOpacity={0.07}
                    strokeWidth={2}
                  />
                  <Area
                    type="linear"
                    dataKey="cancelled"
                    name="Cancelados"
                    stroke="#dc2626"
                    fill="#dc2626"
                    fillOpacity={0.04}
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
        <Panel
          title="Distribución por estado"
          description="Estado actual de los pedidos creados dentro de las fechas seleccionadas."
        >
          {status.length === 0 ? (
            <Empty>Sin pedidos para distribuir.</Empty>
          ) : (
            <>
              <div className="relative h-48">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={status}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="60%"
                      outerRadius="88%"
                      paddingAngle={2}
                      stroke="none"
                    >
                      {status.map((s) => (
                        <Cell key={s.name} fill={s.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold tabular-nums">
                    {number(current.total)}
                  </span>
                  <span className="text-xs text-muted-foreground">Pedidos</span>
                </div>
              </div>
              <StateLegend summary={current} />
            </>
          )}
        </Panel>
      </div>
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Panel
          title="Productos más solicitados"
          description="Top 10 por unidades solicitadas en pedidos no cancelados. No equivale a ventas efectivas."
        >
          {products.length === 0 ? (
            <Empty>No hay productos solicitados en este período.</Empty>
          ) : (
            <div className="space-y-4">
              {products.map((p, i) => (
                <div key={`${p.listingId ?? p.name}-${i}`} className="min-w-0">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="w-5 shrink-0 text-xs text-muted-foreground">
                      {i + 1}.
                    </span>
                    <span className="min-w-0 flex-1 wrap-anywhere font-medium">
                      {p.name}
                    </span>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {number(p.units)} u.
                    </span>
                  </div>
                  <div className="ml-7 mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-brand"
                      style={{ width: `${(p.units / maxUnits) * 100}%` }}
                    />
                  </div>
                  <p className="ml-7 mt-1 text-xs text-muted-foreground">
                    {number(p.orders)} pedidos
                  </p>
                </div>
              ))}
            </div>
          )}
        </Panel>
        <Panel
          title="Rendimiento operativo"
          description="Tiempo entre las transiciones En preparación y Listo, cuando ambas constan en auditoría."
        >
          <div className="rounded-xl bg-brand-soft p-5 text-brand-text">
            <Clock className="size-6" />
            <p className="mt-3 text-3xl font-bold tabular-nums">
              {preparation.averageMinutes === null
                ? "—"
                : `${number(preparation.averageMinutes)} min`}
            </p>
            <p className="mt-1 text-sm font-medium">Preparación promedio</p>
            <p className="mt-2 text-xs">
              {number(preparation.samples)} pedidos con tiempos registrados
            </p>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border p-3">
              <p className="text-xs text-muted-foreground">Retirados</p>
              <p className="mt-1 text-xl font-semibold">
                {number(current.delivered)}
              </p>
            </div>
            <div className="rounded-xl border p-3">
              <p className="text-xs text-muted-foreground">
                Sin estimación de precio
              </p>
              <p className="mt-1 text-xl font-semibold">
                {number(current.ordersWithoutEstimate)}
              </p>
            </div>
          </div>
          <p className="mt-4 flex gap-2 text-xs leading-relaxed text-muted-foreground">
            <Info className="size-4 shrink-0" /> Los pedidos sin transiciones
            completas no se incluyen en el promedio. El subtotal estimado
            excluye cancelaciones e importes no informados.
          </p>
        </Panel>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <div>
          <h2 className="text-xl font-bold">Inventario y stock</h2>
          <p className="text-sm text-muted-foreground">
            Estado actual de publicaciones y movimientos del período.
          </p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Metric
          icon={Boxes}
          label="Publicaciones activas"
          value={number(inventory.active)}
          detail={`${number(inventory.inactive)} inactivas`}
        />
        <Metric
          icon={AlertTriangle}
          label="Stock bajo"
          value={number(inventory.low)}
          detail="Según el umbral de cada publicación"
        />
        <Metric
          icon={PackageOpen}
          label="Sin stock"
          value={number(inventory.out)}
          detail="Publicaciones activas sin unidades"
        />
        <Metric
          icon={PackageCheck}
          label="Unidades disponibles"
          value={number(inventory.units)}
          detail="Existencias actuales en publicaciones activas"
        />
      </div>
      <div className="grid min-w-0 gap-4 xl:grid-cols-2">
        <Panel
          title="Estado del inventario"
          description="Fotografía del stock actual, independiente del filtro de fechas."
        >
          {inventory.active === 0 ? (
            <Empty>No hay publicaciones activas.</Empty>
          ) : (
            <>
              <div className="flex h-4 overflow-hidden rounded-full bg-muted">
                {stock
                  .filter((s) => s.value > 0)
                  .map((s) => (
                    <div
                      key={s.name}
                      style={{
                        width: `${(s.value / inventory.active) * 100}%`,
                        background: s.color,
                      }}
                      title={`${s.name}: ${s.value}`}
                    />
                  ))}
              </div>
              <div className="mt-5 space-y-4">
                {stock.map((s) => (
                  <div
                    key={s.name}
                    className="flex items-center gap-3 rounded-xl border p-3 text-sm"
                  >
                    <span
                      className="size-3 rounded-full"
                      style={{ background: s.color }}
                    />
                    <span className="flex-1">{s.name}</span>
                    <strong className="tabular-nums">{number(s.value)}</strong>
                    <span className="w-14 text-right text-muted-foreground tabular-nums">
                      {number(percentage(s.value, inventory.active) ?? 0)}%
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </Panel>
        <Panel
          title="Movimientos de stock"
          description={`Entradas: ${number(incoming)} unidades · Salidas: ${number(outgoing)} unidades. No representan ventas.`}
        >
          {movements.length === 0 ? (
            <Empty>No hay movimientos de stock en este período.</Empty>
          ) : (
            <>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <BarChart
                    data={movementData}
                    margin={{ left: -15, right: 8, top: 8, bottom: 20 }}
                  >
                    <CartesianGrid
                      stroke="var(--border)"
                      strokeDasharray="4 4"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={axis}
                      interval={0}
                      angle={-30}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis allowDecimals={false} tick={axis} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar
                      dataKey="incoming"
                      name="Entradas"
                      fill="#16a34a"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="outgoing"
                      name="Salidas"
                      fill="#0284c7"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-3 overflow-x-auto catalog-scrollbar">
                <table className="w-full text-left text-xs">
                  <thead className="text-muted-foreground">
                    <tr>
                      <th className="py-2">Motivo</th>
                      <th className="py-2 text-right">Mov.</th>
                      <th className="py-2 text-right">Entradas</th>
                      <th className="py-2 text-right">Salidas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {movementData.map((m) => (
                      <tr key={m.kind} className="border-t border-border">
                        <td className="py-2">{m.label}</td>
                        <td className="text-right tabular-nums">
                          {number(m.count)}
                        </td>
                        <td className="text-right tabular-nums">
                          {number(m.incoming)}
                        </td>
                        <td className="text-right tabular-nums">
                          {number(m.outgoing)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Panel>
      </div>
    </div>
  );
}
