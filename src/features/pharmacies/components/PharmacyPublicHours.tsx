import { useState } from "react";
import {
  CalendarDays,
  Clock,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Info,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { PharmacyCardData } from "../types/pharmacy.types";
import {
  useGetPublicPharmacyScheduleQuery,
  type PublicScheduleMonth,
} from "../publicPharmacyApi";
import { WEEKDAYS } from "../utils/scheduleForms";
import { adjacentMonth, monthCells } from "../utils/calendarSchedule";
import {
  dayKind,
  dutyKnown,
  intervalLabel,
  scheduleMonthArgs,
} from "../utils/publicSchedule";

const styles = {
  regular: {
    label: "Atención habitual",
    dot: "bg-emerald-500",
    cell: "bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  },
  closed: {
    label: "Cerrado",
    dot: "bg-red-500",
    cell: "bg-red-500/10 text-red-700 dark:text-red-300",
  },
  special: {
    label: "Horario especial",
    dot: "bg-amber-500",
    cell: "bg-amber-500/10 text-amber-800 dark:text-amber-300",
  },
  duty: {
    label: "De turno",
    dot: "bg-sky-500",
    cell: "bg-sky-500/10 text-sky-800 dark:text-sky-300",
  },
} as const;
const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
const monthLabel = (month: string) =>
  new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(month + "-01T00:00:00Z"));
const navClass =
  "inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-background px-2 text-sm hover:border-brand/40 hover:bg-brand-soft hover:text-brand-text focus-visible:outline-2 focus-visible:outline-brand disabled:pointer-events-none disabled:opacity-40";

type Props = {
  pharmacy: PharmacyCardData;
  today: string;
  currentMonth?: PublicScheduleMonth;
  currentLoading: boolean;
  currentError: boolean;
  retryCurrent: () => void;
};
export function PharmacyPublicHours({
  pharmacy,
  today,
  currentMonth,
  currentLoading,
  currentError,
  retryCurrent,
}: Props) {
  const [open, setOpen] = useState(false);
  const [chosenMonth, setChosenMonth] = useState(today.slice(0, 7));
  const [chosenDate, setChosenDate] = useState(today);
  const todayMonth = today.slice(0, 7);
  const month = chosenMonth < todayMonth ? todayMonth : chosenMonth;
  const selected =
    chosenDate < today || !chosenDate.startsWith(month + "-")
      ? month === todayMonth
        ? today
        : month + "-01"
      : chosenDate;
  const isCurrent = month === todayMonth;
  const query = useGetPublicPharmacyScheduleQuery(
    scheduleMonthArgs(pharmacy.id, month),
    { skip: !open || isCurrent, refetchOnMountOrArgChange: true },
  );
  const data = isCurrent ? currentMonth : query.currentData;
  const loading = isCurrent ? currentLoading : query.isFetching;
  const error = isCurrent ? currentError : query.isError;
  const day = data?.days.find((d) => d.date === selected);
  const weekday = (new Date(today + "T00:00:00Z").getUTCDay() + 6) % 7;
  function changeMonth(next: string) {
    if (next < todayMonth || next > "2100-12") return;
    setChosenMonth(next);
    setChosenDate(next === todayMonth ? today : next + "-01");
  }
  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group rounded-2xl border border-border bg-card"
    >
      <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl p-4 hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-brand [&::-webkit-details-marker]:hidden">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
          <Clock className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Horarios de atención</p>
          <p className="text-xs text-muted-foreground">
            Consultá los horarios semanales, excepciones y guardias
          </p>
        </div>
        <ChevronDown className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      {open && (
        <div className="space-y-4 border-t border-border p-3 sm:p-4">
          <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-2">
              <h3 className="text-sm font-semibold">Horario habitual</h3>
              {WEEKDAYS.map((name, index) => {
                const slots = (pharmacy.weeklyHours ?? [])
                  .filter((r) => r.dayOfWeek === index + 1)
                  .sort((a, b) => a.opensAt.localeCompare(b.opensAt));
                const label = pharmacy.open24Hours
                  ? "24 horas"
                  : slots.length
                    ? slots
                        .map(
                          (s) =>
                            `${s.opensAt} – ${s.closesAt}${s.closesAt < s.opensAt ? " (+1 día)" : ""}`,
                        )
                        .join(" / ")
                    : "Cerrado";
                return (
                  <div
                    key={name}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm",
                      index === weekday
                        ? "bg-brand-soft text-brand-text"
                        : "bg-muted/40",
                    )}
                  >
                    <span className="font-medium">
                      {name}
                      {index === weekday && (
                        <span className="ml-2 text-xs font-normal">Hoy</span>
                      )}
                    </span>
                    <span className="text-right tabular-nums">{label}</span>
                  </div>
                );
              })}
              <p className="text-xs text-muted-foreground">
                Las franjas nocturnas pueden continuar al día siguiente. El
                calendario muestra las horas efectivas de cada fecha.
              </p>
            </div>
            <div className="min-w-0 space-y-3">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <CalendarDays className="size-4 text-brand-text" />
                Calendario mensual
              </h3>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  aria-label="Mes anterior"
                  className={navClass}
                  disabled={month <= todayMonth}
                  onClick={() => changeMonth(adjacentMonth(month, -1))}
                >
                  <ChevronLeft className="size-4" />
                </button>
                <h4 className="text-center text-sm font-semibold capitalize sm:text-base">
                  {monthLabel(month)}
                </h4>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className={navClass}
                    onClick={() => changeMonth(todayMonth)}
                  >
                    Hoy
                  </button>
                  <button
                    type="button"
                    aria-label="Mes siguiente"
                    className={navClass}
                    disabled={month >= "2100-12"}
                    onClick={() => changeMonth(adjacentMonth(month, 1))}
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
              {loading && !data && (
                <p role="status" className="text-sm text-muted-foreground">
                  Cargando horarios…
                </p>
              )}
              {error && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border p-3 text-sm"
                >
                  <span>No pudimos consultar el calendario.</span>
                  <button
                    type="button"
                    className={navClass}
                    onClick={() =>
                      isCurrent ? retryCurrent() : void query.refetch()
                    }
                  >
                    <RefreshCw className="mr-1 size-4" /> Reintentar
                  </button>
                </div>
              )}
              <div
                className="grid grid-cols-7 gap-1 sm:gap-2"
                aria-label="Calendario de horarios"
              >
                {WEEKDAYS.map((name) => (
                  <span
                    key={name}
                    className="py-1 text-center text-[11px] text-muted-foreground sm:text-xs"
                  >
                    {name.slice(0, 3)}
                  </span>
                ))}
                {monthCells(month).map((date, index) => {
                  if (!date)
                    return <div key={`empty-${index}`} aria-hidden="true" />;

                  const row = data?.days.find((d) => d.date === date);
                  const kind = row ? dayKind(row) : null;
                  const known = data ? dutyKnown(data, date) : false;

                  const label = !kind
                    ? "Horario no disponible"
                    : !known && kind === "closed"
                      ? "Cerrado según horario informado"
                      : styles[kind].label;

                  const past = date < today;

                  return (
                    <button
                      key={date}
                      type="button"
                      disabled={past || !row}
                      aria-current={date === today ? "date" : undefined}
                      aria-pressed={selected === date}
                      aria-label={`${dateLabel(date)}: ${label}${past ? ", fecha pasada" : ""}`}
                      onClick={() => setChosenDate(date)}
                      className={cn(
                        "flex min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-border p-1 text-xs font-medium hover:border-brand/60 focus-visible:outline-2 focus-visible:outline-brand disabled:cursor-default disabled:opacity-45 sm:min-h-14 sm:text-sm",
                        kind && styles[kind].cell,
                        selected === date && "border-brand ring-2 ring-brand",
                        date === today && "font-bold",
                      )}
                    >
                      {Number(date.slice(-2))}

                      {kind && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 rounded-full",
                            styles[kind].dot,
                          )}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap gap-x-3 gap-y-2 text-xs text-muted-foreground">
                {Object.entries(styles).map(([key, style]) => (
                  <span key={key} className="flex items-center gap-1.5">
                    <span className={cn("size-2 rounded-full", style.dot)} />
                    {style.label}
                  </span>
                ))}
              </div>
              {data &&
                (!data.dutyCalendarConfigured ||
                  !data.previousDutyCalendarConfigured) && (
                  <p className="flex items-start gap-2 text-xs text-muted-foreground">
                    <Info className="size-4 shrink-0" />
                    Parte del calendario de guardias no está configurado. Los
                    horarios indicados pueden no incluir todos los turnos.
                  </p>
                )}
              {day && (
                <div
                  className="space-y-2 rounded-xl border border-border bg-background p-3"
                  aria-live="polite"
                >
                  <p className="text-sm font-semibold capitalize">
                    {dateLabel(selected)}{" "}
                    {selected === today && (
                      <span className="ml-1 text-xs font-medium text-brand-text">
                        · Hoy
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {day.special ? "Horario especial" : "Horario habitual"}
                    {day.dutyIntervals.length
                      ? " · Incluye guardia oficial"
                      : ""}
                  </p>
                  {day.intervals.length ? (
                    <div className="flex flex-wrap gap-2">
                      {day.intervals.map((i) => (
                        <span
                          key={i.opensAt}
                          className="rounded-lg bg-brand-soft px-3 py-2 text-sm font-medium text-brand-text tabular-nums"
                        >
                          {intervalLabel([i])}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm">
                      {data && dutyKnown(data, selected)
                        ? "Cerrado durante todo el día"
                        : "Sin horario de atención confirmado"}
                    </p>
                  )}
                  {!!day.dutyIntervals.length && (
                    <p className="text-xs text-brand-text">
                      Guardia: {intervalLabel(day.dutyIntervals)}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            Horarios de Argentina. Los turnos oficiales tienen prioridad sobre
            las excepciones y el horario habitual. Las fechas futuras pueden
            cambiar.
          </p>
        </div>
      )}
    </details>
  );
}
