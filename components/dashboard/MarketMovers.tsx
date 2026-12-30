"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ArrowUpRight, RefreshCw } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { FavoriteButton } from "@/components/stocks/FavoriteButton";
import { SymbolMark } from "@/components/stocks/SymbolMark";
import { formatMarketCurrency } from "@/lib/format/market";
import type { RankingResponse } from "@/lib/types/market";
import { useSnapshot } from "@/lib/client/use-snapshot";

const groups = [
  { slug: "most-active", th: "คึกคัก", en: "Most active" },
  { slug: "top-gainers", th: "ขึ้นสูงสุด", en: "Gainers" },
  { slug: "top-losers", th: "ลงสูงสุด", en: "Losers" }
] as const;

export function MarketMovers({ revision }: { revision: number }) {
  const { t, locale } = useI18n();
  const th = locale === "th";
  const [group, setGroup] = useState<typeof groups[number]>(groups[0]);
  const [attempt, setAttempt] = useState(0);
  const link = `/rankings/${group.slug}`;
  const { data, failed, loading } = useSnapshot<RankingResponse>(`/api${link}`, revision + attempt);
  const stale = data?.stale || failed;
  const scope = data?.scope === "curated-universe" ? th ? "ชุดคัดเลือก" : "Curated list" : th ? "หุ้นสหรัฐฯ" : "U.S. stocks";
  const dateLocale = th ? "th-TH" : "en-US";

  return <section className="panel flex min-h-[400px] flex-col p-4 sm:p-5 xl:p-6" aria-labelledby="movers-heading" aria-busy={loading}>
    <div className="flex items-center justify-between">
      <h2 id="movers-heading" className="text-lg font-semibold">{th ? "หุ้นเด่นวันนี้" : "Market movers"}</h2>
      <Link href="/rankings" aria-label={t("nav.rankings")} className="-mr-1 rounded-lg p-1 text-muted hover:bg-elevated hover:text-accent"><ArrowUpRight size={18} /></Link>
    </div>
    <div className="mt-3 flex rounded-[10px] bg-elevated p-1" role="group" aria-label={th ? "ประเภทอันดับ" : "Ranking category"}>
      {groups.map((item) => <button key={item.slug} type="button" onClick={() => setGroup(item)} aria-pressed={group === item}
        className="segment flex-1 whitespace-nowrap px-1.5 max-sm:min-h-9">{item[locale]}</button>)}
    </div>
    {data?.stocks.length ? <ul className="mt-1.5 flex flex-1 flex-col divide-y divide-line">
      {data.stocks.slice(0, 5).map((stock) => {
        const change = stock.changePercent;
        return <li key={stock.symbol} className="flex flex-1 items-center gap-1">
          <Link href={`/stocks/${encodeURIComponent(stock.symbol)}`} title={stock.name}
            className="group flex min-w-0 flex-1 items-center gap-2.5 py-2">
            <SymbolMark symbol={stock.symbol} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold group-hover:text-accent">{stock.symbol}</p>
              <p className="truncate text-[11.5px] text-muted">{stock.name}</p>
            </div>
            <div className="text-right">
              <p className="text-[13px] font-semibold">{formatMarketCurrency(stock.latestPrice, stock.currency ?? "", dateLocale)}</p>
              <p className={`text-xs font-semibold ${!change ? "text-muted" : change < 0 ? "text-danger" : "text-success"}`}>
                {change == null ? "—" : `${change > 0 ? "+" : ""}${change.toFixed(2)}%`}
              </p>
            </div>
          </Link>
          <div className="-mr-2.5"><FavoriteButton compact stock={{ symbol: stock.symbol, name: stock.name, price: stock.latestPrice ?? undefined, changePercent: change ?? undefined }} /></div>
        </li>;
      })}
    </ul> : loading ? <div role="status" className="mt-2 flex flex-1 animate-pulse flex-col justify-around gap-2">
      <span className="sr-only">{t("common.loading")}</span>
      {Array.from({ length: 5 }, (_, index) => <div key={index} className="flex items-center gap-3">
        <div className="size-9 rounded-full bg-elevated" /><div className="h-6 w-1/3 rounded bg-elevated" /><div className="ml-auto h-6 w-1/5 rounded bg-elevated" />
      </div>)}
    </div> : <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 py-6 text-sm text-muted">
      {failed ? t("rankings.loadError") : t("common.noData")}
      <button type="button" className="btn-premium" onClick={() => setAttempt((value) => value + 1)}><RefreshCw size={14} />{t("common.retry")}</button>
    </div>}
    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs">
      <span className="text-muted">
        {stale && data && <span className="font-semibold text-warning">{th ? "ข้อมูลเก่า · " : "Stale · "}</span>}
        {scope}
        {data && <time title={new Date(data.fetchedAt).toLocaleString(dateLocale)} dateTime={data.fetchedAt}> · {th ? "ดึงเมื่อ" : "Fetched"} {new Date(data.fetchedAt).toLocaleTimeString(dateLocale, { hour: "2-digit", minute: "2-digit", hour12: false })}</time>}
      </span>
      <Link href={link} className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">{th ? "ดูทั้งหมด" : "View all"} <ArrowRight size={14} /></Link>
    </div>
  </section>;
}
