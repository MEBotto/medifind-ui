import { test } from "node:test";
import assert from "node:assert/strict";
import { comboboxPosition } from "../src/components/common/comboboxPosition.ts";
const viewport = { left: 0, top: 0, width: 800, height: 600 };
test("opens below when there is room", () => {
  assert.deepEqual(
    comboboxPosition(
      { left: 100, top: 100, bottom: 148, width: 280 },
      viewport,
      240,
    ),
    { left: 100, top: 154, width: 280, maxHeight: 438 },
  );
});
test("opens above near the bottom", () => {
  const p = comboboxPosition(
    { left: 100, top: 480, bottom: 528, width: 280 },
    viewport,
    240,
  );
  assert.equal(p.top, 234);
  assert.equal(p.maxHeight, 466);
});
test("clamps horizontally and vertically on a small screen", () => {
  const p = comboboxPosition(
    { left: 240, top: 100, bottom: 148, width: 400 },
    { left: 0, top: 0, width: 320, height: 260 },
    350,
  );
  assert.equal(p.left, 8);
  assert.equal(p.width, 304);
  assert.equal(p.maxHeight, 98);
  assert.equal(p.top, 154);
});
