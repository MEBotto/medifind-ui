import test from "node:test";
import assert from "node:assert/strict";
import {
  argentinaScheduleNow,
  scheduleMonthArgs,
  intervalLabel,
  dayKind,
  containsTime,
  dutyKnown,
  todayScheduleLabel,
} from "../src/features/pharmacies/utils/publicSchedule.ts";
const interval = (opensAt, closesAt) => ({ opensAt, closesAt });
const day = (intervals, dutyIntervals = [], special = false) => ({
  date: "2026-12-01",
  intervals,
  dutyIntervals,
  special,
});
test("Argentina date/time at midnight irrespective of client zone", () => {
  assert.deepEqual(argentinaScheduleNow(new Date("2026-12-01T02:59:00Z")), {
    date: "2026-11-30",
    time: "23:59",
  });
  assert.deepEqual(argentinaScheduleNow(new Date("2026-12-01T03:00:00Z")), {
    date: "2026-12-01",
    time: "00:00",
  });
  assert.deepEqual(scheduleMonthArgs("p", "2026-12"), {
    id: "p",
    year: 2026,
    month: 12,
  });
});
test("daily labels show actual intervals, closed, 24 hours and unknown", () => {
  assert.equal(
    intervalLabel([interval("07:00", "13:00"), interval("16:00", "20:00")]),
    "07:00 – 13:00 / 16:00 – 20:00",
  );
  assert.equal(todayScheduleLabel(day([]), true, false), "Cerrado hoy");
  assert.equal(
    todayScheduleLabel(day([]), false, false),
    "Sin horario confirmado",
  );
  assert.equal(
    todayScheduleLabel(day([interval("00:00", "24:00")]), true, true),
    "24 horas",
  );
});
test("duty priority and exact end boundary", () => {
  assert.equal(
    dayKind(
      day([interval("00:00", "08:00")], [interval("00:00", "08:00")], true),
    ),
    "duty",
  );
  assert.equal(dayKind(day([], [], true)), "closed");
  assert.equal(dayKind(day([interval("08:00", "12:00")], [], true)), "special");
  assert.equal(containsTime([interval("00:00", "08:00")], "08:00"), false);
  assert.equal(containsTime([interval("00:00", "08:00")], "07:59"), true);
});
test("missing guard calendar on prior month is distinguished", () => {
  const month = {
    dutyCalendarConfigured: true,
    previousDutyCalendarConfigured: false,
  };
  assert.equal(dutyKnown(month, "2026-12-01"), false);
  assert.equal(dutyKnown(month, "2026-12-02"), true);
});
