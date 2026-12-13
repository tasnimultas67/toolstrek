import assert from "node:assert/strict";
import test from "node:test";
import {
  getDayOfYear,
  getEasterDate,
  getISOWeek,
  isLeapYear,
} from "../app/(main)/tools-compo/tools/calendar-generator/calendarData.js";
import {
  computeValueExtent,
  niceScale,
} from "../app/(main)/tools-compo/tools/bar-chart-generator/barChartEngine.js";
import {
  contrastRatio,
  parseColor,
  toHex,
} from "../app/(main)/tools-compo/tools/color-contrast-checker/contrastData.js";

test("calendar calculator handles leap years, Easter, ISO weeks, and day counts", () => {
  assert.equal(isLeapYear(2000), true);
  assert.equal(isLeapYear(1900), false);
  const easter = getEasterDate(2026);
  assert.deepEqual(
    [easter.getFullYear(), easter.getMonth(), easter.getDate()],
    [2026, 3, 5],
  );
  assert.equal(getISOWeek(2021, 0, 4), 1);
  assert.equal(getDayOfYear(2024, 11, 31), 366);
});

test("bar chart calculator includes stacked positive and negative totals", () => {
  assert.deepEqual(
    computeValueExtent(
      [{ values: [3, -4] }, { values: [5, -6] }],
      "stacked",
    ),
    { min: -10, max: 8 },
  );
  assert.deepEqual(niceScale(-5, 7, 4), {
    min: -5,
    max: 10,
    step: 5,
    ticks: [-5, 0, 5, 10],
  });
});

test("color converter parses hex colors and computes WCAG black-white contrast", () => {
  assert.deepEqual(parseColor("#abc"), { r: 170, g: 187, b: 204, a: 1 });
  assert.equal(toHex(parseColor("rgb(255, 0, 128)")), "#ff0080");
  assert.equal(contrastRatio(parseColor("#000"), parseColor("#fff")), 21);
});
