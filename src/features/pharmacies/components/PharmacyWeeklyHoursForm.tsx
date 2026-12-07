import { useState } from "react";
import {
  Clock,
  Plus,
  Trash2,
  Copy,
  Info,
  CalendarDays,
  List,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  useUpdateMyPharmacyHoursMutation,
  type PharmacyCommercial,
  type PharmacyOwner,
} from "../myPharmacyApi";
import {
  normalizeWeekly,
  WEEKDAYS,
  weeklyErrors,
} from "../utils/scheduleForms";
import { usePharmacySection } from "../hooks/usePharmacySection";
import { PharmacySectionActions } from "./PharmacySectionActions";
import { PharmacyWeeklyCalendar } from "./PharmacyWeeklyCalendar";
export function PharmacyWeeklyHoursForm({
  owner,
  pharmacy,
  refresh,
}: {
  owner: PharmacyOwner;
  pharmacy: PharmacyCommercial;
  refresh: () => Promise<void>;
}) {
  const s = usePharmacySection(owner, normalizeWeekly(pharmacy), refresh);
  const [mutate] = useUpdateMyPharmacyHoursMutation();
  const [attempted, setAttempted] = useState(false);
  const [touched, setTouched] = useState(false);
  const [view, setView] = useState<"calendar" | "list">("calendar");
  const [revision, setRevision] = useState(0);
  const rows = s.draft.weeklyHours;
  const errors = weeklyErrors(rows);
  const update = (next: typeof rows) => {
    s.setDraft((d) => ({ ...d, weeklyHours: next }));
    setTouched(true);
  };
  function add(dayOfWeek: number) {
    if (rows.length >= 28) return;
    const last = rows.filter((r) => r.dayOfWeek === dayOfWeek).at(-1);
    update([
      ...rows,
      {
        dayOfWeek,
        opensAt: last ? "16:00" : "08:00",
        closesAt: last ? "20:00" : "12:00",
      },
    ]);
  }
  function copyMonday() {
    const monday = rows.filter((r) => r.dayOfWeek === 1);
    const next = [
      ...rows.filter((r) => r.dayOfWeek >= 6),
      ...[1, 2, 3, 4, 5].flatMap((dayOfWeek) =>
        monday.map((r) => ({ ...r, dayOfWeek })),
      ),
    ];
    if (next.length <= 28) {
      update(next);
      setRevision((v) => v + 1);
    }
  }
  return (
    <form
      noValidate
      className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setAttempted(true);
        if (Object.keys(errors).length || rows.length > 28) return;
        void s
          .save(async () =>
            normalizeWeekly(
              await mutate({ owner, body: normalizeWeekly(s.draft) }).unwrap(),
            ),
          )
          .then((saved) => {
            if (saved) setRevision((v) => v + 1);
          });
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 font-semibold">
            <Clock className="size-5 text-brand-text" />
            Horarios habituales
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Configurá una o varias franjas por día. Horario de Argentina.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={
            s.busy ||
            s.draft.open24Hours ||
            !rows.some((r) => r.dayOfWeek === 1) ||
            rows.filter((r) => r.dayOfWeek >= 6).length +
              rows.filter((r) => r.dayOfWeek === 1).length * 5 >
              28
          }
          onClick={copyMonday}
          className="cursor-pointer rounded-xl gap-2"
        >
          <Copy className="size-4" />
          Copiar lunes a viernes
        </Button>
      </div>
      <fieldset disabled={s.busy} className="space-y-3 min-w-0">
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3">
          <input
            type="checkbox"
            className="size-4 accent-sky-600 cursor-pointer"
            checked={s.draft.open24Hours}
            onChange={(e) =>
              s.setDraft((d) => ({ ...d, open24Hours: e.target.checked }))
            }
          />
          <span>
            <span className="block text-sm font-medium">
              Atención las 24 horas
            </span>
            <span className="block text-xs text-muted-foreground">
              Conserva las franjas habituales para cuando desactives esta
              opción.
            </span>
          </span>
        </label>
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Vista de horarios"
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={view === "calendar"}
            onClick={() => setView("calendar")}
            className={cn(
              "cursor-pointer rounded-lg gap-2",
              view === "calendar" && "bg-brand-soft text-brand-text",
            )}
          >
            <CalendarDays className="size-4" />
            Calendario
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={view === "list"}
            onClick={() => setView("list")}
            className={cn(
              "cursor-pointer rounded-lg gap-2",
              view === "list" && "bg-brand-soft text-brand-text",
            )}
          >
            <List className="size-4" />
            Lista
          </Button>
        </div>
        {s.draft.open24Hours && (
          <p className="text-sm text-brand-text rounded-lg bg-brand-soft p-3">
            Atención las 24 horas activa. Las franjas guardadas se muestran como
            referencia y no se aplican mientras esté activa.
          </p>
        )}
        {view === "calendar" ? (
          <PharmacyWeeklyCalendar
            key={revision}
            rows={rows}
            disabled={s.busy || s.draft.open24Hours}
            onChange={update}
          />
        ) : (
          <div
            className={cn("grid gap-2", s.draft.open24Hours && "opacity-50")}
          >
            {WEEKDAYS.map((day, i) => {
              const entries = rows
                .map((r, index) => ({ r, index }))
                .filter(({ r }) => r.dayOfWeek === i + 1);
              return (
                <div
                  key={day}
                  className="rounded-xl border border-border p-3 grid gap-3 lg:grid-cols-[130px_minmax(0,1fr)_auto] lg:items-start"
                >
                  <div className="flex items-center gap-2 py-1.5">
                    <span className="font-medium text-sm">{day}</span>
                    {!entries.length && (
                      <span className="text-xs text-muted-foreground">
                        Cerrado
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {entries.map(({ r, index }) => (
                      <div key={index} className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="flex-1 min-w-26 max-w-40">
                            <label
                              className="sr-only"
                              htmlFor={`weekly-start-${index}`}
                            >
                              {day} apertura
                            </label>
                            <Input
                              id={`weekly-start-${index}`}
                              type="time"
                              value={r.opensAt}
                              aria-invalid={Boolean(
                                (attempted || touched) && errors[index],
                              )}
                              disabled={s.draft.open24Hours}
                              className="rounded-lg"
                              onChange={(e) =>
                                update(
                                  rows.map((x, j) =>
                                    j === index
                                      ? { ...x, opensAt: e.target.value }
                                      : x,
                                  ),
                                )
                              }
                            />
                          </div>
                          <span className="text-xs text-muted-foreground">
                            a
                          </span>
                          <div className="flex-1 min-w-26 max-w-40">
                            <label
                              className="sr-only"
                              htmlFor={`weekly-end-${index}`}
                            >
                              {day} cierre
                            </label>
                            <Input
                              id={`weekly-end-${index}`}
                              type="time"
                              value={r.closesAt}
                              aria-invalid={Boolean(
                                (attempted || touched) && errors[index],
                              )}
                              disabled={s.draft.open24Hours}
                              className="rounded-lg"
                              onChange={(e) =>
                                update(
                                  rows.map((x, j) =>
                                    j === index
                                      ? { ...x, closesAt: e.target.value }
                                      : x,
                                  ),
                                )
                              }
                            />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={s.draft.open24Hours}
                            aria-label={`Eliminar franja de ${day}`}
                            onClick={() =>
                              update(rows.filter((_, j) => j !== index))
                            }
                            className="cursor-pointer text-red-600"
                          >
                            <Trash2 className="size-4" />
                          </Button>
                          {r.closesAt < r.opensAt && (
                            <span className="text-xs text-muted-foreground">
                              Día siguiente
                            </span>
                          )}
                        </div>
                        {(attempted || touched) && errors[index] && (
                          <p className="text-xs text-red-600 dark:text-red-400">
                            {errors[index]}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={s.draft.open24Hours || rows.length >= 28}
                    className="cursor-pointer rounded-lg gap-2 justify-self-start"
                    onClick={() => add(i + 1)}
                  >
                    <Plus className="size-4" />
                    Franja
                  </Button>
                </div>
              );
            })}
          </div>
        )}
        {Object.keys(errors).length > 0 && (attempted || touched) && (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            Hay franjas inválidas o superpuestas. Revisá los bloques marcados o
            cambiá a la vista Lista.
          </p>
        )}
        <p className="text-xs text-muted-foreground text-right">
          {rows.length}/28 franjas semanales
        </p>
      </fieldset>
      <div className="flex items-start gap-2 rounded-xl bg-brand-soft p-3 text-xs text-brand-text">
        <Info className="size-4 shrink-0" />
        Un día sin franjas se considera cerrado. Los horarios nocturnos pueden
        continuar al día siguiente. Las excepciones y los turnos oficiales
        tienen prioridad.
      </div>
      <PharmacySectionActions
        {...s}
        onReset={() => {
          s.reset();
          setRevision((v) => v + 1);
          setAttempted(false);
          setTouched(false);
        }}
        onReload={() => void s.reload()}
      />
    </form>
  );
}
