"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { SymbolMark } from "./SymbolMark";
import { Sparkline } from "./Sparkline";
import { useSearchStore } from "@/store/search-store";
import { useMarketQuotes } from "@/lib/client/use-market-quotes";
import { useWatchlistStore } from "@/store/watchlist-store";
import { EmptyState } from "@/components/ui/EmptyState";
import { PremiumButton } from "@/components/ui/PremiumButton";
import { useI18n } from "@/components/i18n/I18nProvider";
import { formatMarketCurrency } from "@/lib/format/market";

const mag7 = ["AAPL", "MSFT", "NVDA", "AMZN", "GOOGL", "META", "TSLA"];

function trendClass(trend: string | null | undefined) {
  if (trend === "bullish") return "border-success/25 bg-success/10 text-success";
  if (trend === "bearish") return "border-danger/25 bg-danger/10 text-danger";
  return "border-line bg-elevated text-muted";
}

export function WatchlistGrid() {
  const search = useSearchStore((s) => s.open);
  const watchlist = useWatchlistStore((s) => s.watchlist);
  const removeStock = useWatchlistStore((s) => s.removeStock);
  const addStock = useWatchlistStore((s) => s.addStock);
  const { quotes, errors } = useMarketQuotes(watchlist.map(({ symbol }) => symbol), "technical", 120_000);
  const { locale, t } = useI18n();

  if (!watchlist.length) {
    return (
      <EmptyState
        title={t("watchlist.emptyTitle")}
        description={t("watchlist.emptyDesc")}
        actions={
          <div className="space-y-7">
            <div className="flex flex-wrap justify-center gap-2">
              <PremiumButton onClick={search} tone="primary"><Search size={16} />{t("nav.searchStocks")}</PremiumButton>
              <PremiumButton href="/rankings">{locale === "th" ? "ดูอันดับหุ้น" : "Browse rankings"}</PremiumButton>
            </div>
            <p className="section-kicker">{locale === "th" ? "เพิ่มหุ้นจากรายชื่อนี้" : "Quick add"}</p>
            <div className="flex max-w-lg flex-wrap justify-center gap-2">
              {[...mag7, "PTT.BK"].map((symbol) => <PremiumButton key={symbol} onClick={() => addStock({ symbol })}>+ {symbol}</PremiumButton>)}
            </div>
          </div>
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {watchlist.map((item) => {
        const q = quotes[item.symbol];
        const positive = (q?.changePercent ?? item.changePercent ?? 0) >= 0;
        const trendLabel = q?.insight.trend === "bullish" ? t("stock.trendBullish") : q?.insight.trend === "bearish" ? t("stock.trendBearish") : q?.insight.trend === "neutral" ? t("stock.trendSideways") : "—";

        return (
          <article key={item.symbol} className="flex flex-col panel p-5 transition-all hover:border-accent/40">
            <div className="flex items-start justify-between gap-3">
              <Link href={`/stocks/${encodeURIComponent(item.symbol)}`} className="flex min-w-0 flex-1 items-center gap-2.5 hover:text-accent">
                <SymbolMark symbol={item.symbol} />
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold">{item.symbol}</h2>
                  <p className="truncate text-xs text-muted">{q?.name ?? item.name}</p>
                </div>
              </Link>
              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${trendClass(q?.insight.trend)}`}>{trendLabel}</span>
            </div>

            <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
              <div><p className="section-kicker">{t("common.price")}</p><p className="mt-1 text-2xl font-bold tabular-nums text-ink">{q ? formatMarketCurrency(q.latestPrice, q.currency ?? "") : "—"}</p></div>
              <div className="text-right"><p className="section-kicker">{t("common.change")}</p><p className={`mt-1 text-xl font-bold tabular-nums ${positive ? "text-success" : "text-danger"}`}>{q?.changePercent != null ? `${positive ? "+" : ""}${q.changePercent.toFixed(2)}%` : "—"}</p></div>
            </div>

            {q && <div className="mt-3">
              <Sparkline data={q.candles.slice(-30).map(({ close }) => close)} positive={positive} />
            </div>}
            {(q?.freshness.stale || errors[item.symbol]) && <p className="mt-2 text-xs text-warning">{q
              ? locale === "th" ? "ข้อมูลล่าสุดที่มี" : "Last available snapshot"
              : locale === "th" ? "ไม่มีข้อมูลราคา" : "Quote unavailable"}</p>}
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => removeStock(item.symbol)} className="btn-premium border-danger/20 px-2.5 text-xs text-danger hover:border-danger/35 hover:text-danger">{t("common.remove")}</button>
              <Link href={`/stocks/${encodeURIComponent(item.symbol)}`} className="btn-premium flex-1 text-center text-xs">{locale === "th" ? "ดูรายละเอียด" : "View Detail"}</Link>
              <Link href={`/compare?symbols=${encodeURIComponent(item.symbol)}`} className="btn-premium text-xs">{t("nav.compare")}</Link>
            </div>
          </article>
        );
      })}
    </div>
  );
}
