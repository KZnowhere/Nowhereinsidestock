export const benchmarks = [
  { symbol: "^GSPC", name: "S&P 500" },
  { symbol: "^IXIC", name: "Nasdaq" },
  { symbol: "TDEX.BK", name: "SET50 ETF" },
  { symbol: "THB=X", name: "USD/THB" }
] as const;

export type Benchmark = typeof benchmarks[number];
export type Observation = { date: string; close: number };
export type BenchmarkSnapshot = { points: Observation[]; stale: boolean };
export type MarketBoard = Partial<Record<Benchmark["symbol"], BenchmarkSnapshot>>;

export const periods = { "1W": 7, "1M": 30, "3M": 90, "6M": 180, "1Y": 365 };
export type Period = keyof typeof periods;

// Anchor the range to the last trading date, independent of the viewer's time zone.
export function inPeriod(points: Observation[], period: Period) {
  const last = points.at(-1);
  if (!last) return [];
  const cutoff = new Date(Date.parse(last.date) - periods[period] * 86400000).toISOString().slice(0, 10);
  return points.filter(({ date }) => date >= cutoff);
}

export function movement(points: Observation[]) {
  if (points.length < 2 || points[0].close <= 0) return null;
  const delta = points.at(-1)!.close - points[0].close;
  return { delta, percent: 100 * delta / points[0].close };
}
