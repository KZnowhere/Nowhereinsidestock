import assert from "node:assert/strict";
import test from "node:test";
import { inPeriod, movement } from "../lib/finance/benchmarks.ts";

const series = [
  { date: "2024-02-22", close: 90 },
  { date: "2024-02-23", close: 100 },
  { date: "2024-02-29", close: 110 },
  { date: "2024-03-01", close: 95 }
];

test("chart periods count calendar days back from the latest close, including leap days", () => {
  assert.deepEqual(inPeriod(series, "1W"), series.slice(1));
  assert.deepEqual(inPeriod(series, "1M"), series);
  assert.deepEqual(inPeriod([], "1Y"), []);
});

test("market changes use the first displayed close as the base", () => {
  assert.deepEqual(movement(inPeriod(series, "1W")), { delta: -5, percent: -5 });
  assert.deepEqual(movement(series.slice(1, 3)), { delta: 10, percent: 10 });
  assert.deepEqual(movement([series[0], series[0]]), { delta: 0, percent: 0 });
  assert.equal(movement(series.slice(-1)), null);
  assert.equal(movement([]), null);
  assert.equal(movement([{ date: "2024-02-21", close: 0 }, ...series]), null);
});
