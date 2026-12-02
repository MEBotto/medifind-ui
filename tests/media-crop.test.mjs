import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cropLayout,
  imageRect,
  clampPan,
  clampZoom,
} from "../src/features/media/cropGeometry.ts";

test("cover fills the full output and limits pan to the image edges", () => {
  for (const rotation of [0, 90, 180, 270])
    for (const zoom of [1, 1.5, 3])
      for (const pan of [-1, 0, 1]) {
        const r = cropLayout(
          1600,
          900,
          512,
          512,
          "cover",
          zoom,
          pan,
          pan,
          rotation,
        );
        assert.ok(r.x <= 1e-9 && r.y <= 1e-9);
        assert.ok(r.x + r.width >= 512 - 1e-9 && r.y + r.height >= 512 - 1e-9);
      }
});
test("contain preserves the whole product without distortion at initial zoom", () => {
  assert.deepEqual(imageRect(1000, 500, 800, 800, "contain", 1, 0, 0), {
    width: 800,
    height: 400,
    x: 0,
    y: 200,
  });
  const r = cropLayout(1000, 500, 800, 800, "contain", 1, 0, 0, 90);
  assert.equal(r.width, 400);
  assert.equal(r.height, 800);
});
test("clamps zoom and pan", () => {
  assert.equal(clampZoom(0), 1);
  assert.equal(clampZoom(6), 3);
  assert.equal(clampPan(-2), -1);
  assert.equal(clampPan(2), 1);
});
