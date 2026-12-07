import type {
  PublicScheduleDay,
  PublicScheduleInterval,
  PublicScheduleMonth,
} from "../publicPharmacyApi";

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Argentina/Buenos_Aires",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
export function argentinaScheduleNow(now = new Date()) {
  const parts = Object.fromEntries(
    formatter.formatToParts(now).map((p) => [p.type, p.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    time: `${parts.hour}:${parts.minute}`,
  };
}
export function scheduleMonthArgs(id: string, month: string) {
  return {
    id,
    year: Number(month.slice(0, 4)),
    month: Number(month.slice(5, 7)),
  };
}
export function intervalLabel(intervals: PublicScheduleInterval[]) {
  if (!intervals.length) return "Cerrado";
  if (
    intervals.length === 1 &&
    intervals[0].opensAt === "00:00" &&
    intervals[0].closesAt === "24:00"
  )
    return "24 horas";
  return intervals.map((i) => `${i.opensAt} – ${i.closesAt}`).join(" / ");
}
export function dayKind(
  day: PublicScheduleDay,
): "duty" | "closed" | "special" | "regular" {
  if (day.dutyIntervals.length) return "duty";
  if (!day.intervals.length) return "closed";
  return day.special ? "special" : "regular";
}
export function containsTime(
  intervals: PublicScheduleInterval[],
  time: string,
) {
  return intervals.some((i) => i.opensAt <= time && time < i.closesAt);
}
export function dutyKnown(month: PublicScheduleMonth, date: string) {
  return (
    month.dutyCalendarConfigured &&
    (!date.endsWith("-01") || month.previousDutyCalendarConfigured)
  );
}
export function todayScheduleLabel(
  day: PublicScheduleDay | undefined,
  known: boolean,
  onDuty: boolean,
) {
  if (!day) return onDuty ? "De turno ahora" : "Horario no disponible";
  if (!known && !day.intervals.length) return "Sin horario confirmado";
  return day.intervals.length ? intervalLabel(day.intervals) : "Cerrado hoy";
}
