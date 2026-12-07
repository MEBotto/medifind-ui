import { ChevronLeft, ChevronRight, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SpecialHours } from "../myPharmacyApi";
import { adjacentMonth, monthCells } from "../utils/calendarSchedule";
import { argentinaDate, WEEKDAYS } from "../utils/scheduleForms";

type Props = {
  rows: SpecialHours[];
  month: string;
  selected: string;
  disabled: boolean;
  onMonth: (month: string) => void;
  onSelect: (date: string) => void;
};
export function PharmacySpecialCalendar({
  rows,
  month,
  selected,
  disabled,
  onMonth,
  onSelect,
}: Props) {
  const today = argentinaDate();
  const title = new Intl.DateTimeFormat("es-AR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(month + "-01T00:00:00Z"));
  const previous = adjacentMonth(month, -1),
    next = adjacentMonth(month, 1);
  return (
    <div className="space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold capitalize">{title}</h3>
        <div className="flex items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={disabled}
            onClick={() => {
              onMonth(today.slice(0, 7));
              onSelect(today);
            }}
            className="cursor-pointer rounded-lg"
          >
            Hoy
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Mes anterior"
            disabled={disabled || previous === month}
            onClick={() => onMonth(previous)}
            className="cursor-pointer rounded-lg"
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label="Mes siguiente"
            disabled={disabled || next === month}
            onClick={() => onMonth(next)}
            className="cursor-pointer rounded-lg"
          >
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {WEEKDAYS.map((day) => (
          <span
            key={day}
            className="py-1 text-center text-xs text-muted-foreground"
          >
            {day.slice(0, 3)}
          </span>
        ))}
        {monthCells(month).map((date, index) => {
          if (!date) return <div key={`empty-${index}`} aria-hidden="true" />;
          const row = rows.find((r) => r.date === date),
            status = row
              ? row.open24Hours
                ? "24"
                : row.intervals.length
                  ? "custom"
                  : "closed"
              : "regular";
          const label =
            status === "24"
              ? "24 horas"
              : status === "custom"
                ? "Horario especial"
                : status === "closed"
                  ? "Cerrado"
                  : "Horario habitual";
          return (
            <button
              key={date}
              type="button"
              disabled={disabled}
              aria-pressed={date === selected}
              aria-current={date === today ? "date" : undefined}
              aria-label={`${date.split("-").reverse().join("/")}: ${label}`}
              onClick={() => onSelect(date)}
              className={cn(
                "relative flex min-h-12 sm:min-h-20 flex-col items-center justify-center gap-1 rounded-lg border border-border p-1 text-xs font-medium cursor-pointer hover:border-brand/60 focus-visible:ring-2 focus-visible:ring-ring",
                status === "closed" &&
                  "bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300",
                status === "custom" &&
                  "bg-amber-50 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300",
                status === "24" &&
                  "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300",
                date === selected && "ring-2 ring-brand border-brand",
                date === today && "font-bold",
              )}
            >
              <span>{Number(date.slice(-2))}</span>
              {status !== "regular" && (
                <>
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 rounded-full bg-current sm:hidden")}
                  />
                  <span className="hidden sm:block text-[10px] text-center leading-tight">
                    {label}
                  </span>
                </>
              )}
              {date === today && <span className="sr-only">Hoy</span>}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-red-500" />
          Cerrado
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-amber-500" />
          Horario especial
        </span>
        <span className="flex items-center gap-1">
          <span className="size-2 rounded-full bg-emerald-500" />
          24 horas
        </span>
        <span className="flex items-center gap-1">
          <CalendarDays className="size-3" />
          Sin marca: horario habitual
        </span>
      </div>
    </div>
  );
}
