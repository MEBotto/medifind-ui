import { test } from "node:test";
import assert from "node:assert/strict";
import {
  getOrderPaginationItems,
  getOrderPageRange,
  DEFAULT_ORDER_PAGE_SIZE,
  ORDER_PAGE_SIZES,
  normalizeOrderSearch,
} from "../src/features/orders/orderPagination.ts";
test("pagination shows all short histories", () =>
  assert.deepEqual(getOrderPaginationItems(2, 4), [1, 2, 3, 4]));
test("pagination truncates long histories without duplicate pages", () => {
  assert.deepEqual(getOrderPaginationItems(1, 20), [1, 2, 3, 4, 5, "end", 20]);
  assert.deepEqual(getOrderPaginationItems(10, 20), [
    1,
    "start",
    9,
    10,
    11,
    "end",
    20,
  ]);
  assert.deepEqual(getOrderPaginationItems(20, 20), [
    1,
    "start",
    16,
    17,
    18,
    19,
    20,
  ]);
});

test("zero matches have no range; page 2 has only the remaining matches", () => {
  assert.equal(getOrderPageRange(1, 6, 0), null);
  assert.deepEqual(getOrderPageRange(2, 6, 8), { first: 7, last: 8 });
  assert.deepEqual(getOrderPageRange(99, 6, 8), { first: 7, last: 8 });
});
test("compact page size and search limits", () => {
  assert.equal(DEFAULT_ORDER_PAGE_SIZE, 6);
  assert.deepEqual(ORDER_PAGE_SIZES, [3, 6, 9, 12]);
  assert.equal(normalizeOrderSearch("  farmacia  "), "farmacia");
  assert.equal(normalizeOrderSearch("x".repeat(150)).length, 120);
});
