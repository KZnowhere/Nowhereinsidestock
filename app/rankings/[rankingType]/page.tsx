"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { SymbolMark } from "@/components/stocks/SymbolMark";
import { useSnapshot } from "@/lib/client/use-snapshot";
import { FavoriteButton } from "@/components/stocks/FavoriteButton";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { PageShell } from "@/components/ui/PageShell";
import { useI18n } from "@/components/i18n/I18nProvider";
import { formatCompactNumber, formatMarketCurrency } from "@/lib/format/market";
import type { RankingResponse } from "@/lib/types/market";

function trendClasses(trend: string | null) {
  if (trend === "uptrend") return "border-success/25 bg-success/10 text-success";
  if (trend === "downtrend") return "border-danger/25 bg-danger/10 text-danger";
  return "border-line bg-elevated text-muted";
}

const localizedTitles: Record<string, { en: string; th: string }> = {
  "top-gainers": { en: "Top Gainers", th: "หุ้นขึ้นสูงสุด" },
  "top-losers": { en: "Top Losers", th: "หุ้นลงสูงสุด" },
  "most-active": { en: "Most Active", th: "ซื้อขายคึกคักที่สุด" },
  "highest-market-cap": { en: "Highest Market Cap", th: "มูลค่าตลาดสูงสุด" },
  "highest-volume": { en: "Highest Volume", th: "ปริมาณซื้อขายสูงสุด" },
  "strongest-momentum": { en: "Strongest Momentum", th: "โมเมนตัมแข็งแรงที่สุด" },
  "lowest-volatility": { en: "Lowest Volatility", th: "ความผันผวนต่ำสุด" },
  "magnificent-seven": { en: "Magnificent Seven", th: "Magnificent Seven" },
  "thai-stocks": { en: "Thai Stocks", th: "หุ้นไทย" },
  "ai-tech": { en: "AI / Tech", th: "AI / Tech" }
};

export default function RankingDetailPage() {
  const params = useParams<{ rankingType: string }>();
  const [attempt, setAttempt] = useState(0);
  const { locale, t } = useI18n();
  const { data, loading, failed } = useSnapshot<RankingResponse>(`/api/rankings/${encodeURIComponent(params.rankingType)}`, attempt);
  const th = locale === "th";
  const dateLocale = th ? "th-TH" : "en-US";

  const title = localizedTitles[params.rankingType]?.[locale] ?? data?.title ?? params.rankingType;
  const trendLabel = (trend: string | null) => trend == null ? "—" : trend === "uptrend" ? (locale === "th" ? "ขาขึ้น" : "Uptrend") : trend === "downtrend" ? (locale === "th" ? "ขาลง" : "Downtrend") : (locale === "th" ? "ไซด์เวย์" : "Sideway");

  return (
    <PageShell size="wide" className="space-y-6">
      {loading && !data && <LoadingSkeleton label={locale === "th" ? "กำลังโหลดอันดับหุ้น" : "Loading ranking"} />}
      {failed && !loading && <ErrorState message={t("rankings.loadError")} onRetry={() => setAttempt((value) => value + 1)} />}

      {data && (
        <>
          <div>
            <Link href="/rankings" className="text-xs font-semibold text-accent hover:underline">← {t("nav.rankings")}</Link><span className="ml-3 text-xs text-muted">{data.source}</span>
            <h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">{title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className={`rounded-full border px-2.5 py-1 ${data.scope === "market-screener" ? "border-success/25 bg-success/10 text-success" : "border-warning/25 bg-warning/10 text-warning"}`}>
                {data.scope === "market-screener" ? (locale === "th" ? "ชุดคัดกรองหุ้นสหรัฐจาก Yahoo" : data.scopeLabel) : (locale === "th" ? "ชุดหุ้นคัดเลือก · ไม่ใช่ทั้งตลาด" : data.scopeLabel)}
              </span>
              <span>{locale === "th" ? "ดึงข้อมูล" : "Fetched"} {new Date(data.fetchedAt).toLocaleString(locale === "th" ? "th-TH" : "en-US")}</span>
            </div>
            <p className="mt-2 text-sm text-muted">{locale === "th"
              ? `แสดง ${data.stocks.length} จาก ${data.candidateCount ?? data.stocks.length} รายการ`
              : `Showing ${data.stocks.length} of ${data.candidateCount ?? data.stocks.length} candidates`}
              {!!data.missingMetricCount && (locale === "th" ? ` · ขาดข้อมูล ${data.missingMetricCount} รายการ` : ` · ${data.missingMetricCount} missing the ranking metric`)}
            </p>
            {(data.stale || failed) && <p className="mt-1 text-sm text-warning">{locale === "th" ? "กำลังแสดงข้อมูลล่าสุดที่มี" : "Showing the last available snapshot."}</p>}
            {data.curatedFallback && <p className="mt-1 text-sm text-warning">{locale === "th" ? "ชุดคัดกรองผู้ให้ข้อมูลไม่พร้อม" : "Provider screen unavailable."}</p>}

          </div>

          {data.stocks.length === 0 ? (
            <ErrorState message={locale === "th" ? "ไม่มีข้อมูลอันดับหุ้น" : "No ranking data available."} />
          ) : (
            <div className="overflow-hidden panel">
              <div className="divide-y divide-line">
                {data.stocks.map((stock) => {
                  const change = stock.changePercent;
                  const href = `/stocks/${encodeURIComponent(stock.symbol)}`;
                  const volume = formatCompactNumber(stock.volume);
                  return (
                    <div key={stock.symbol} className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-4 hover:bg-accent/5 sm:gap-x-4 sm:px-5">
                      <span className="w-4 text-center text-xs font-semibold text-muted">{stock.rank}</span>
                      <Link href={href} className="group flex min-w-0 flex-1 items-center gap-3">
                        <span className="hidden min-[375px]:inline-flex"><SymbolMark symbol={stock.symbol} /></span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold group-hover:text-accent">{stock.symbol}</p>
                          <p className="mt-0.5 truncate text-xs text-muted" title={stock.name}>{stock.name}</p>
                        </div>
                      </Link>
                      {stock.trend && <span className={`hidden rounded-lg border px-2 py-1 text-xs font-medium md:inline-flex ${trendClasses(stock.trend)}`}>{trendLabel(stock.trend)}</span>}
                      <div className="hidden w-20 text-right sm:block">
                        <p className="text-xs text-muted">{th ? "ปริมาณ" : "Volume"}</p>
                        <p className="mt-0.5 text-sm font-medium">{volume}</p>
                      </div>
                      <div className="text-right sm:w-28">
                        <p className="text-sm font-semibold">{formatMarketCurrency(stock.latestPrice, stock.currency ?? "", dateLocale)}</p>
                        <p className={`mt-0.5 text-xs font-semibold ${!change ? "text-muted" : change > 0 ? "text-success" : "text-danger"}`}>
                          {change == null ? "—" : `${change > 0 ? "+" : ""}${change.toFixed(2)}%`}
                        </p>
                      </div>
                      <FavoriteButton stock={{ symbol: stock.symbol, name: stock.name, price: stock.latestPrice ?? undefined, changePercent: change ?? undefined }} compact />
                      <div className="order-last flex w-full gap-2 sm:order-none sm:w-auto">
                        <Link href={href} className="btn-premium flex-1 px-2.5 text-xs">{th ? "รายละเอียด" : "Detail"}</Link>
                        <Link href={`/compare?symbols=${encodeURIComponent(stock.symbol)}`} className="btn-premium flex-1 px-2.5 text-xs">{t("nav.compare")}</Link>
                      </div>
                      <div className="flex w-full flex-wrap gap-x-4 gap-y-1 text-xs text-muted empty:hidden sm:pl-8">
                        {stock.marketTime && <time dateTime={stock.marketTime}>{new Date(stock.marketTime).toLocaleString(dateLocale)}</time>}
                        <span className="sm:hidden">{th ? "ปริมาณ" : "Vol"} {volume}</span>
                        {stock.momentumScore != null ? <span>{t("stock.momentum")} {stock.momentumScore.toFixed(2)}%</span>
                          : stock.volatility != null && <span>{th ? "ความผันผวนรายปี (60 รอบ)" : "Annualized volatility (60 returns)"} {stock.volatility.toFixed(2)}%</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </PageShell>
  );
}
