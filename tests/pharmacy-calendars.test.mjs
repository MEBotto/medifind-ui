import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
// Match Vite's extensionless TypeScript import for this isolated Node test.
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (
      specifier === "./scheduleForms" &&
      context.parentURL?.endsWith("/calendarSchedule.ts")
    )
      return nextResolve("./scheduleForms.ts", context);
    return nextResolve(specifier, context);
  },
});
const {
  weekBlocks,
  calendarCandidate,
  calendarChangeValid,
  monthCells,
  adjacentMonth,
} = await import("../src/features/pharmacies/utils/calendarSchedule.ts");
hook.deregister();
const row = (dayOfWeek, opensAt, closesAt) => ({
  dayOfWeek,
  opensAt,
  closesAt,
});
test("overnight block splits at Sunday/Monday without duplicating stored interval", () => {
  assert.deepEqual(weekBlocks([row(7, "22:00", "02:00")]), [
    {
      index: 0,
      day: 7,
      start: 1320,
      end: 1440,
      continuation: false,
      continues: true,
    },
    {
      index: 0,
      day: 1,
      start: 0,
      end: 120,
      continuation: true,
      continues: false,
    },
  ]);
  assert.equal(weekBlocks([row(1, "22:00", "00:00")]).length, 1);
});
test("create backwards, midnight end, overlap and limits", () => {
  assert.deepEqual(calendarCandidate([], 1, null, "create", 720, 480), [
    row(1, "08:00", "12:00"),
  ]);
  assert.deepEqual(calendarCandidate([], 2, null, "create", 1425, 1440), [
    row(2, "23:45", "00:00"),
  ]);
  assert.equal(
    calendarChangeValid(
      calendarCandidate(
        [row(1, "08:00", "12:00")],
        1,
        null,
        "create",
        600,
        780,
      ),
    ),
    false,
  );
  assert.equal(
    calendarCandidate(
      Array(28).fill(row(1, "08:00", "12:00")),
      2,
      null,
      "create",
      0,
      60,
    ),
    null,
  );
});
test("move and resize preserve duration, reject impossible intervals", () => {
  assert.deepEqual(
    calendarCandidate([row(1, "08:00", "12:00")], 1, 0, "move", 480, 540),
    [row(1, "09:00", "13:00")],
  );
  assert.deepEqual(
    calendarCandidate([row(1, "08:00", "12:00")], 1, 0, "end", 720, 780),
    [row(1, "08:00", "13:00")],
  );
  assert.equal(
    calendarCandidate([row(1, "08:00", "12:00")], 1, 0, "start", 480, 720),
    null,
  );
});
test("calendar month grid is Monday-first and handles leap years and boundaries", () => {
  assert.equal(monthCells("2026-12")[0], null);
  assert.equal(monthCells("2026-12")[1], "2026-12-01");
  assert.equal(monthCells("2028-02").filter(Boolean).length, 29);
  assert.equal(monthCells("2026-02").filter(Boolean).length, 28);
  assert.equal(adjacentMonth("2026-12", 1), "2027-01");
  assert.equal(adjacentMonth("1900-01", -1), "1900-01");
});
