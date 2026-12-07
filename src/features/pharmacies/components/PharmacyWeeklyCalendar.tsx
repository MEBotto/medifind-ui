import { useRef, useState, type PointerEvent } from "react";
import { Plus, Trash2, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { WeeklyInterval } from "../pharmacyApi";
import { WEEKDAYS, weeklyErrors } from "../utils/scheduleForms";
import {
  calendarCandidate,
  calendarChangeValid,
  clock,
  weekBlocks,
  type DragMode,
} from "../utils/calendarSchedule";

type Props = {
  rows: WeeklyInterval[];
  disabled: boolean;
  onChange: (rows: WeeklyInterval[]) => void;
};
type Gesture = {
  day: number;
  index: number | null;
  mode: DragMode;
  from: number;
  pointer: number;
  original: WeeklyInterval[];
  y: number;
};
const position = (event: PointerEvent<HTMLDivElement>) => {
  const rect = event.currentTarget.getBoundingClientRect();
  return Math.max(
    0,
    Math.min(
      1440,
      Math.round(((event.clientY - rect.top) / rect.height) * 96) * 15,
    ),
  );
};
export function PharmacyWeeklyCalendar({ rows, disabled, onChange }: Props) {
  const [day, setDay] = useState(1);
  const [selected, setSelected] = useState<number | null>(null);
  const [preview, setPreview] = useState<WeeklyInterval[] | null>(null);
  const [notice, setNotice] = useState("");
  const gesture = useRef<Gesture | null>(null);
  const blocks = weekBlocks(preview ?? rows);
  const errors = weeklyErrors(preview ?? rows);
  const active = selected === null ? undefined : rows[selected];
  const chosenDay = active?.dayOfWeek ?? day;
  const overnight = weekBlocks(rows).filter(
    (b) => b.day === chosenDay && b.continuation,
  );
  const dayEntries = rows
    .map((row, index) => ({ row, index }))
    .filter((x) => x.row.dayOfWeek === chosenDay);
  function select(index: number) {
    setSelected(index);
    setDay(rows[index].dayOfWeek);
    setNotice("");
  }
  function add(d: number) {
    if (disabled || rows.length >= 28) return;
    for (let m = 480; m < 1440; m += 15) {
      const candidate = calendarCandidate(
        rows,
        d,
        null,
        "create",
        m,
        Math.min(m + 60, 1440),
      );
      if (calendarChangeValid(candidate)) {
        onChange(candidate);
        setSelected(rows.length);
        setDay(d);
        setNotice("");
        return;
      }
    }
    for (let m = 0; m < 480; m += 15) {
      const candidate = calendarCandidate(rows, d, null, "create", m, m + 60);
      if (calendarChangeValid(candidate)) {
        onChange(candidate);
        setSelected(rows.length);
        setDay(d);
        setNotice("");
        return;
      }
    }
    setNotice(
      "No hay una franja libre de una hora. Usá la vista Lista para ingresar otra duración.",
    );
  }
  function down(e: PointerEvent<HTMLDivElement>, d: number) {
    if (disabled || e.button !== 0 || e.pointerType !== "mouse") return;
    const target = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-slot]",
    );
    const index = target ? Number(target.dataset.slot) : null;
    const mode = (e.target as HTMLElement).closest<HTMLElement>("[data-mode]")
      ?.dataset.mode as DragMode | undefined;
    if (target?.dataset.continuation === "true") {
      if (index !== null) select(index);
      return;
    }
    gesture.current = {
      day: d,
      index,
      mode: index === null ? "create" : (mode ?? "move"),
      from: position(e),
      pointer: e.pointerId,
      original: rows,
      y: e.clientY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
    setNotice("");
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    if (Math.abs(e.clientY - g.y) < 4) {
      setPreview(null);
      return;
    }
    setPreview(
      calendarCandidate(
        g.original,
        g.day,
        g.index,
        g.mode,
        g.from,
        position(e),
      ),
    );
  }
  function cancel() {
    gesture.current = null;
    setPreview(null);
  }
  function up(e: PointerEvent<HTMLDivElement>) {
    const g = gesture.current;
    if (!g || g.pointer !== e.pointerId) return;
    cancel();
    if (e.currentTarget.hasPointerCapture(e.pointerId))
      e.currentTarget.releasePointerCapture(e.pointerId);
    if (disabled || g.original !== rows) return;
    if (Math.abs(e.clientY - g.y) < 4 && g.index !== null) {
      select(g.index);
      return;
    }
    const to =
      Math.abs(e.clientY - g.y) < 4 ? Math.min(g.from + 60, 1440) : position(e);
    const candidate = calendarCandidate(
      rows,
      g.day,
      g.index,
      g.mode,
      g.from,
      to,
    );
    if (!calendarChangeValid(candidate)) {
      setNotice(
        "La franja no es válida o se superpone con otra. No se aplicó el cambio.",
      );
      return;
    }
    onChange(candidate);
    setDay(g.day);
    setSelected(g.index ?? rows.length);
  }
  function edit(patch: Partial<WeeklyInterval>) {
    if (selected === null || disabled) return;
    onChange(rows.map((r, i) => (i === selected ? { ...r, ...patch } : r)));
  }
  return (
    <div className="space-y-4 min-w-0">
      <div className="hidden lg:block rounded-xl border border-border overflow-hidden">
        <div className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))] bg-muted/40 border-b border-border">
          <span className="p-2 text-center text-xs text-muted-foreground">
            Hora
          </span>
          {WEEKDAYS.map((label, i) => (
            <button
              type="button"
              key={label}
              disabled={disabled}
              onClick={() => {
                setDay(i + 1);
                setSelected(null);
              }}
              className={cn(
                "cursor-pointer border-l border-border p-2 text-center text-xs font-medium hover:bg-brand-soft",
                chosenDay === i + 1 && "bg-brand-soft text-brand-text",
              )}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-[52px_repeat(7,minmax(0,1fr))]">
          <div className="relative h-[576px] bg-muted/20">
            {Array.from({ length: 12 }, (_, i) => (
              <span
                key={i}
                style={{ top: `${(i / 12) * 100}%` }}
                className="absolute right-2 text-[10px] text-muted-foreground"
              >
                {clock(i * 120)}
              </span>
            ))}
          </div>
          {WEEKDAYS.map((label, i) => (
            <div
              key={label}
              onPointerDown={(e) => down(e, i + 1)}
              onPointerMove={move}
              onPointerUp={up}
              onPointerCancel={cancel}
              onLostPointerCapture={cancel}
              className={cn(
                "relative h-[576px] select-none border-l border-border",
                disabled ? "cursor-not-allowed" : "cursor-crosshair",
                i >= 5 && "bg-muted/30",
              )}
            >
              {Array.from({ length: 24 }, (_, h) => (
                <div
                  key={h}
                  className="absolute inset-x-0 border-t border-border/60 pointer-events-none"
                  style={{ top: `${(h / 24) * 100}%` }}
                />
              ))}
              {blocks
                .filter((b) => b.day === i + 1)
                .map((b) => (
                  <button
                    key={`${b.index}-${b.day}-${b.continuation}`}
                    type="button"
                    disabled={disabled}
                    data-slot={b.index}
                    data-continuation={b.continuation}
                    aria-label={`${label}: ${clock(b.start)} a ${b.end === 1440 ? "24:00" : clock(b.end)}${b.continuation ? ", continuación nocturna" : ""}`}
                    onClick={() => {
                      if (!gesture.current && !preview && rows[b.index])
                        select(b.index);
                    }}
                    style={{
                      top: `${(b.start / 1440) * 100}%`,
                      height: `${((b.end - b.start) / 1440) * 100}%`,
                      minHeight: 6,
                    }}
                    className={cn(
                      "group absolute inset-x-1 rounded-md border overflow-hidden px-1 text-left text-[10px] leading-tight cursor-grab active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-ring",
                      errors[b.index]
                        ? "border-red-500 bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200"
                        : "border-sky-400 bg-sky-100 text-sky-800 dark:border-sky-700 dark:bg-sky-950 dark:text-sky-200",
                      selected === b.index && "ring-2 ring-brand",
                    )}
                  >
                    {!b.continuation && (
                      <span
                        data-mode="start"
                        className="absolute inset-x-0 top-0 h-1 cursor-ns-resize hover:bg-brand/50"
                      />
                    )}
                    <span className="block truncate font-medium">
                      {clock(b.start)}–{b.end === 1440 ? "24:00" : clock(b.end)}
                    </span>
                    {b.continuation && (
                      <span className="block truncate opacity-75">
                        Del día anterior
                      </span>
                    )}
                    {b.continues && (
                      <span className="block truncate opacity-75">
                        Continúa mañana
                      </span>
                    )}
                    {!b.continues && !b.continuation && (
                      <span
                        data-mode="end"
                        className="absolute inset-x-0 bottom-0 h-1 cursor-ns-resize hover:bg-brand/50"
                      />
                    )}
                  </button>
                ))}
            </div>
          ))}
        </div>
      </div>
      <div className="hidden lg:flex items-center gap-2 text-xs text-muted-foreground">
        <Clock className="size-4" /> Arrastrá para crear o mover una franja.
        Ajustá sus extremos o seleccioná una franja para editar la hora exacta.
      </div>
      <div className="grid grid-cols-7 gap-1 lg:hidden">
        {WEEKDAYS.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={chosenDay === i + 1}
            onClick={() => {
              setDay(i + 1);
              setSelected(null);
            }}
            className={cn(
              "min-h-11 rounded-lg border border-border cursor-pointer text-xs font-medium",
              chosenDay === i + 1 &&
                "bg-brand-soft text-brand-text border-brand/40",
            )}
            aria-label={label}
          >
            {label.slice(0, 3)}
            <span className="block text-[10px] opacity-70">
              {rows.filter((r) => r.dayOfWeek === i + 1).length}
            </span>
          </button>
        ))}
      </div>
      <div className="rounded-xl border border-border p-3 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-medium">{WEEKDAYS[chosenDay - 1]}</h3>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || rows.length >= 28}
            onClick={() => add(chosenDay)}
            className="cursor-pointer rounded-lg gap-2"
          >
            <Plus className="size-4" />
            Agregar franja
          </Button>
        </div>
        {!dayEntries.length && !overnight.length && (
          <p className="text-sm text-muted-foreground">
            Cerrado según el horario habitual.
          </p>
        )}
        {overnight.map((b) => (
          <button
            type="button"
            key={`carry-${b.index}`}
            disabled={disabled}
            onClick={() => select(b.index)}
            className="block cursor-pointer rounded-lg border border-sky-300 bg-brand-soft px-3 py-2 text-xs text-brand-text"
          >
            00:00 – {clock(b.end)} · Del día anterior (editar)
          </button>
        ))}
        <div className="flex flex-wrap gap-2">
          {dayEntries.map(({ row, index }) => (
            <button
              key={index}
              type="button"
              disabled={disabled}
              onClick={() => select(index)}
              className={cn(
                "min-h-10 cursor-pointer rounded-lg border border-border px-3 py-2 text-sm",
                selected === index &&
                  "bg-brand-soft text-brand-text border-brand/40",
                weeklyErrors(rows)[index] && "border-red-500",
              )}
            >
              {row.opensAt} – {row.closesAt}
              {row.closesAt < row.opensAt ? " (+1 día)" : ""}
            </button>
          ))}
        </div>
        {active && selected !== null && (
          <div className="border-t border-border pt-3 space-y-2">
            <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
              <label className="text-xs font-medium space-y-1">
                Día
                <select
                  disabled={disabled}
                  className="block w-full h-10 rounded-lg border border-input bg-background px-2 cursor-pointer"
                  value={active.dayOfWeek}
                  onChange={(e) => {
                    const d = Number(e.target.value);
                    setDay(d);
                    edit({ dayOfWeek: d });
                  }}
                >
                  {WEEKDAYS.map((d, i) => (
                    <option key={d} value={i + 1}>
                      {d}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-medium space-y-1">
                Apertura
                <Input
                  disabled={disabled}
                  type="time"
                  value={active.opensAt}
                  aria-invalid={Boolean(weeklyErrors(rows)[selected])}
                  onChange={(e) => edit({ opensAt: e.target.value })}
                />
              </label>
              <label className="text-xs font-medium space-y-1">
                Cierre
                <Input
                  disabled={disabled}
                  type="time"
                  value={active.closesAt}
                  aria-invalid={Boolean(weeklyErrors(rows)[selected])}
                  onChange={(e) => edit({ closesAt: e.target.value })}
                />
              </label>
              <Button
                type="button"
                variant="outline"
                disabled={disabled}
                onClick={() => {
                  onChange(rows.filter((_, i) => i !== selected));
                  setSelected(null);
                }}
                className="cursor-pointer rounded-lg text-red-600 gap-2"
              >
                <Trash2 className="size-4" />
                Eliminar
              </Button>
            </div>
            {weeklyErrors(rows)[selected] && (
              <p
                role="alert"
                className="text-xs text-red-600 dark:text-red-400"
              >
                {weeklyErrors(rows)[selected]}
              </p>
            )}
          </div>
        )}
        {notice && (
          <p role="status" className="text-sm text-red-600 dark:text-red-400">
            {notice}
          </p>
        )}
      </div>
    </div>
  );
}
