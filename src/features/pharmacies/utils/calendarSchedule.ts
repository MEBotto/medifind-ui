import type { WeeklyInterval } from "../pharmacyApi";
import { validDate, weeklyErrors } from "./scheduleForms";

export const minutes = (time: string) =>
  Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
export const clock = (value: number) => {
  const m = ((value % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export type WeekBlock = {
  index: number;
  day: number;
  start: number;
  end: number;
  continuation: boolean;
  continues: boolean;
};
export function weekBlocks(rows: WeeklyInterval[]): WeekBlock[] {
  return rows.flatMap((row, index) => {
    if (
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(row.opensAt) ||
      !/^([01]\d|2[0-3]):[0-5]\d$/.test(row.closesAt) ||
      row.opensAt === row.closesAt
    )
      return [];
    const start = minutes(row.opensAt),
      end = minutes(row.closesAt);
    if (end > start)
      return [
        {
          index,
          day: row.dayOfWeek,
          start,
          end,
          continuation: false,
          continues: false,
        },
      ];
    return [
      {
        index,
        day: row.dayOfWeek,
        start,
        end: 1440,
        continuation: false,
        continues: end > 0,
      },
      ...(end > 0
        ? [
            {
              index,
              day: (row.dayOfWeek % 7) + 1,
              start: 0,
              end,
              continuation: true,
              continues: false,
            },
          ]
        : []),
    ];
  });
}
export type DragMode = "create" | "move" | "start" | "end";
export function calendarCandidate(
  rows: WeeklyInterval[],
  day: number,
  index: number | null,
  mode: DragMode,
  from: number,
  to: number,
): WeeklyInterval[] | null {
  if (mode === "create") {
    if (rows.length >= 28) return null;
    const start = Math.min(from, to, 1425),
      end = Math.max(from, to, start + 15);
    if (end - start >= 1440) return null;
    return [
      ...rows,
      { dayOfWeek: day, opensAt: clock(start), closesAt: clock(end) },
    ];
  }
  if (index === null || !rows[index]) return null;
  const row = rows[index],
    start = minutes(row.opensAt),
    end = minutes(row.closesAt);
  const duration = (end - start + 1440) % 1440;
  if (!duration) return null;
  let a = start,
    b = start + duration;
  const delta = to - from;
  if (mode === "move") {
    a += delta;
    b += delta;
    if (a < 0 || a >= 1440) return null;
  }
  if (mode === "start") a += delta;
  if (mode === "end") b += delta;
  if (a < 0 || a >= 1440 || b - a < 15 || b - a >= 1440) return null;
  return rows.map((r, i) =>
    i === index ? { ...r, opensAt: clock(a), closesAt: clock(b) } : r,
  );
}
export function calendarChangeValid(
  rows: WeeklyInterval[] | null,
): rows is WeeklyInterval[] {
  return rows !== null && Object.keys(weeklyErrors(rows)).length === 0;
}
export function monthCells(month: string): (string | null)[] {
  if (!validDate(month + "-01")) return [];
  const start = new Date(month + "-01T00:00:00Z");
  const offset = (start.getUTCDay() + 6) % 7;
  const next = new Date(start);
  next.setUTCMonth(next.getUTCMonth() + 1);
  next.setUTCDate(0);
  const count = next.getUTCDate();
  return Array.from({ length: Math.ceil((offset + count) / 7) * 7 }, (_, i) =>
    i < offset || i >= offset + count
      ? null
      : `${month}-${String(i - offset + 1).padStart(2, "0")}`,
  );
}
export function adjacentMonth(month: string, delta: number) {
  const d = new Date(month + "-01T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + delta);
  const next = d.toISOString().slice(0, 7);
  return validDate(next + "-01") ? next : month;
}
