import { benchmarks, inPeriod, type MarketBoard } from "@/lib/finance/benchmarks";
import { ANALYTICS_DAYS } from "@/lib/indicators/daily-series";
import { describeDailyHistory, normalizeCandles } from "@/lib/services/market-history";
import { marketErrorResponse, MarketDataError } from "@/lib/services/market-errors";
import { providerCandles } from "@/lib/services/yahoo";

export const maxDuration = 60;

// Only publish daily closes for this fixed board. A single provider outage
// should leave the other instruments available.
export async function GET() {
  const results = await Promise.allSettled(benchmarks.map(async ({ symbol }) => {
    const { value, stale } = await providerCandles(symbol, ANALYTICS_DAYS);
    const { tradingDate, completedSession } = describeDailyHistory(value);
    const closes = new Map<string, number>();
    for (const { date, close } of normalizeCandles(value.quotes, tradingDate)) {
      if (date <= completedSession) closes.set(date, close);
    }
    const points = inPeriod(Array.from(closes, ([date, close]) => ({ date, close })), "1Y");
    if (!points.length) throw new MarketDataError("insufficient_history");
    return { symbol, points, stale };
  }));
  const board: MarketBoard = {};
  for (const result of results) {
    if (result.status !== "fulfilled") continue;
    const { symbol, points, stale } = result.value;
    board[symbol] = { points, stale };
  }
  if (!Object.keys(board).length) return marketErrorResponse(new MarketDataError("provider_unavailable"));
  return Response.json(board, { headers: { "Cache-Control": "no-store" } });
}
