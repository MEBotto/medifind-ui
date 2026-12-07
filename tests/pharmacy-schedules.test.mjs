import test from "node:test";
import assert from "node:assert/strict";
import {
  argentinaDate,
  validDate,
  weeklyErrors,
  specialIntervalErrors,
  normalizeSpecial,
  parseCoordinates,
} from "../src/features/pharmacies/utils/scheduleForms.ts";
const row = (dayOfWeek, opensAt, closesAt) => ({
  dayOfWeek,
  opensAt,
  closesAt,
});
test("split weekly hours and touching intervals are accepted", () =>
  assert.deepEqual(
    weeklyErrors([
      row(1, "08:00", "12:00"),
      row(1, "12:00", "13:00"),
      row(1, "16:00", "20:00"),
    ]),
    {},
  ));
test("weekly overlap and overnight week wrap are rejected", () => {
  assert.ok(
    weeklyErrors([row(7, "22:00", "02:00"), row(1, "01:00", "03:00")])[1],
  );
  assert.ok(
    weeklyErrors([row(1, "09:00", "18:00"), row(1, "10:00", "11:00")])[0],
  );
});
test("special intervals accept midnight end but reject overnight and overlap", () => {
  assert.deepEqual(
    specialIntervalErrors([{ opensAt: "22:00", closesAt: "24:00" }]),
    {},
  );
  assert.ok(
    specialIntervalErrors([{ opensAt: "22:00", closesAt: "02:00" }])[0],
  );
  assert.ok(
    specialIntervalErrors([
      { opensAt: "08:00", closesAt: "13:00" },
      { opensAt: "12:00", closesAt: "15:00" },
    ])[1],
  );
});
test("real dates and Argentina calendar date", () => {
  assert.equal(validDate("2026-02-30"), false);
  assert.equal(validDate("2028-02-29"), true);
  assert.equal(argentinaDate(new Date("2026-12-25T01:00:00Z")), "2026-12-24");
});
test("exceptions are sorted and 24-hour dates have no intervals", () => {
  const rows = normalizeSpecial([
    {
      date: "2026-12-25",
      open24Hours: true,
      intervals: [{ opensAt: "08:00", closesAt: "12:00" }],
    },
    { date: "2026-12-24", open24Hours: false, intervals: [] },
  ]);
  assert.equal(rows[0].date, "2026-12-24");
  assert.deepEqual(rows[1].intervals, []);
});
test("coordinates require a pair and preserve zero", () => {
  assert.deepEqual(parseCoordinates("0", "0"), { lat: 0, lng: 0 });
  assert.deepEqual(parseCoordinates("", ""), { lat: null, lng: null });
  assert.equal(parseCoordinates("", "1"), null);
  assert.equal(parseCoordinates("91", "1"), null);
  assert.equal(parseCoordinates("1", "181"), null);
  assert.equal(parseCoordinates("0x1", "1"), null);
  assert.deepEqual(parseCoordinates("-33.1234567", "-60.1234567"), {
    lat: -33.123457,
    lng: -60.123457,
  });
});
