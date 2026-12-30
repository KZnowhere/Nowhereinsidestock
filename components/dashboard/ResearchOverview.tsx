"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, ArrowUpRight, Bell, BriefcaseBusiness, Calculator, ChevronDown, Clock3, GitCompareArrows, ScanLine, ShieldCheck, Star } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { replayLedger } from "@/lib/finance/portfolio-ledger";
import { formatMarketCurrency } from "@/lib/format/market";
import { useAlertStore } from "@/store/alert-store";
import { usePortfolioStore } from "@/store/portfolio-store";
import { useResearchStore } from "@/store/research-store";
import { useWatchlistStore } from "@/store/watchlist-store";
import { useSearchStore } from "@/store/search-store";

const MagnificentSeven = dynamic(() => import("@/components/stocks/MagnificentSeven").then((module) => module.MagnificentSeven));

function StockLinks({ stocks }: { stocks: Array<{ symbol: string; name?: string }> }) {
  return <ul className="flex flex-wrap gap-1.5">
    {stocks.map(({ symbol, name }) => <li key={symbol} className="min-w-0">
      <Link className="block break-all rounded-lg bg-accent/5 px-2 py-1.5 text-xs font-semibold text-accent hover:bg-accent/10" href={`/stocks/${encodeURIComponent(symbol)}`} title={name}>{symbol}</Link>
    </li>)}
  </ul>;
}

export function ResearchOverview() {
  const watchlist = useWatchlistStore(({ watchlist }) => watchlist);
  const transactions = usePortfolioStore(({ transactions }) => transactions);
  const alerts = useAlertStore(({ alerts }) => alerts);
  const events = useAlertStore(({ events }) => events);
  const recent = useResearchStore(({ recent }) => recent);
  const openSearch = useSearchStore((state) => state.open);
  const [showMarkets, setShowMarkets] = useState(false);
  const { locale, t } = useI18n();
  const th = locale === "th";
  const ledger = useMemo(() => replayLedger(transactions), [transactions]);
  const open = ledger.positions?.filter(({ quantity }) => quantity > 0) ?? [];
  const basis = new Map<string, number>();
  for (const { currency, cost } of open) basis.set(currency, (basis.get(currency) ?? 0) + cost);
  const enabled = alerts.filter((row) => row.enabled).length;
  const unread = events.filter((row) => !row.read).length;
  const tools = [
    { href: "/screener", label: t("home.screenerTitle"), Icon: ScanLine },
    { href: "/compare", label: t("home.compareTitle"), Icon: GitCompareArrows },
    { href: "/tools/fair-value", label: t("home.fairValueTitle"), Icon: Calculator },
    { href: "/tools/risk-planner", label: th ? "วางแผนความเสี่ยง" : "Risk planner", Icon: ShieldCheck }
  ];

  const panels = [
    {
      href: "/watchlist", label: t("watchlist.title"), Icon: Star, color: "text-accent bg-accent/10",
      description: watchlist.length ? th ? `ติดตาม ${watchlist.length} รายการ` : `${watchlist.length} saved symbols` : th ? "กดดาวเพื่อเก็บหุ้นไว้ที่นี่" : "Star a stock to track it here.",
      extra: watchlist.length > 0 && <StockLinks stocks={watchlist.slice(0, 4)} />
    },
    {
      href: "/portfolio", label: t("nav.portfolio"), Icon: BriefcaseBusiness, color: "text-success bg-success/10",
      description: ledger.error ? th ? "ตรวจสอบสมุดรายการ" : "Review the transaction ledger"
        : open.length ? th ? `ถือครอง ${open.length} รายการ · ต้นทุนตามสกุลเงิน` : `${open.length} open positions · cost by currency`
          : th ? "บันทึกรายการแรกของคุณ" : "Record your first transaction.",
      extra: !!basis.size && <ul className="space-y-1 break-words text-sm font-semibold">{[...basis].map(([currency, cost]) => <li key={currency}>{formatMarketCurrency(cost, currency, th ? "th-TH" : "en-US")}</li>)}</ul>
    },
    {
      href: "/alerts", label: t("nav.alerts"), Icon: Bell, color: "text-warning bg-warning/10",
      description: enabled ? th ? `เปิดติดตามบนอุปกรณ์ ${enabled} รายการ` : `${enabled} monitored on this device`
        : alerts.length ? th ? "หยุดการแจ้งเตือนทั้งหมดอยู่" : "All alerts paused." : th ? "ตั้งเตือนราคาหรือสัญญาณ" : "Set a price or signal alert.",
      extra: unread > 0 && <p className="text-sm font-semibold text-accent">{th ? `ยังไม่ได้อ่าน ${unread} รายการ` : `${unread} unread`}</p>
    }
  ];
  return <>
    <section aria-labelledby="my-workspace">
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
        <h2 id="my-workspace" className="text-xl font-semibold">{th ? "พื้นที่ของฉัน" : "My workspace"}</h2>
        <span className="text-xs text-muted">{t("common.localOnly")}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
        {panels.map(({ href, label, Icon, description, color, extra }) => <article key={href} className="panel space-y-3 p-4">
          <h3><Link href={href} className="group flex items-center gap-2.5 text-sm font-semibold hover:text-accent">
            <span className={`rounded-[10px] p-2 ${color}`}><Icon size={17} /></span>{label}
            <ArrowUpRight className="ml-auto text-muted group-hover:text-accent" size={16} />
          </Link></h3>
          <p className="text-[13px] text-muted">{description}</p>
          {extra}
        </article>)}
        <article className="panel space-y-3 p-4">
          <h3 className="flex items-center gap-2.5 text-sm font-semibold">
            <span className="rounded-[10px] bg-elevated p-2 text-secondary"><Clock3 size={17} /></span>
            {th ? "หุ้นที่ดูล่าสุด" : "Recently viewed"}
          </h3>
          {recent.length ? <StockLinks stocks={recent.slice(0, 5)} /> : <button type="button" onClick={openSearch} className="flex items-center gap-1.5 text-[13px] font-medium text-accent hover:underline">{t("nav.searchStocks")} <ArrowRight size={14} /></button>}
        </article>
      </div>
    </section>
    <section>
      <h2 className="mb-3.5 text-xl font-semibold">{th ? "เครื่องมือวิเคราะห์" : "Research tools"}</h2>
      <div className="panel grid grid-cols-2 gap-1 p-2 md:grid-cols-4">
        {tools.map(({ href, label, Icon }) => <Link key={href} href={href} className="flex items-center gap-2.5 rounded-xl p-3 text-[13px] font-medium text-secondary hover:bg-elevated hover:text-accent">
          <Icon size={19} className="shrink-0 text-accent" />{label}
        </Link>)}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] font-medium text-accent">
        <Link className="hover:underline" href="/rankings/top-gainers">{t("rankings.gainers")}</Link>
        <Link className="hover:underline" href="/rankings/most-active">{t("rankings.active")}</Link>
        <Link className="hover:underline" href="/rankings/strongest-momentum">{th ? "โมเมนตัมชุดคัดเลือก" : "Curated momentum"}</Link>
        <Link className="hover:underline" href="/rankings/thai-stocks">{th ? "หุ้นไทย" : "Thai stocks"}</Link>
      </div>
    </section>
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2><Link href="/rankings/magnificent-seven" className="inline-flex items-center gap-2 text-xl font-semibold hover:text-accent">Magnificent Seven <ArrowUpRight size={17} /></Link></h2>
        <button className="btn-premium" type="button" aria-expanded={showMarkets} aria-controls={showMarkets ? "magnificent-seven-quotes" : undefined} onClick={() => setShowMarkets((previous) => !previous)}>
          {showMarkets ? th ? "ซ่อนกราฟ" : "Hide quote charts" : th ? "แสดงกราฟราคา" : "Show quote charts"}
          <ChevronDown size={16} className={showMarkets ? "rotate-180" : ""} />
        </button>
      </div>
      {showMarkets && <div id="magnificent-seven-quotes"><MagnificentSeven /></div>}
    </section>
  </>;
}
