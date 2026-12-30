"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { benchmarks, type Benchmark, type MarketBoard as Board } from "@/lib/finance/benchmarks";
import { BenchmarkCard, BenchmarkChart } from "./BenchmarkChart";
import { MarketMovers } from "./MarketMovers";
import { useSnapshot } from "@/lib/client/use-snapshot";

export function MarketBoard() {
  const { t, locale } = useI18n();
  const [selected, select] = useState<Benchmark>(benchmarks[0]);
  const [revision, refresh] = useState(0);
  const { data, loading, failed } = useSnapshot<Board>("/api/benchmarks", revision);
  const th = locale === "th";
  const refreshLabel = th ? "รีเฟรชข้อมูลตลาด" : "Refresh markets";
  const retry = () => refresh((value) => value + 1);
  const current = data?.[selected.symbol];
  const missing = !loading && benchmarks.some(({ symbol }) => !data?.[symbol]);

  return <section className="space-y-4 sm:space-y-5" aria-labelledby="overview-title">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h1 id="overview-title" className="text-[23px] font-bold tracking-[-.04em] sm:text-[30px]">{t("home.title")}</h1>
      <div className="flex items-center gap-4">
        <span className="hidden text-[13px] text-muted sm:inline">
          {th ? "ราคาปิดรายวัน" : "Daily closes"} · Yahoo Finance
        </span>
        <button type="button" title={refreshLabel} aria-label={refreshLabel} onClick={retry} disabled={loading} className="btn-premium px-3 text-[13px]">
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          <span className="hidden sm:inline">{t("common.refresh")}</span>
        </button>
      </div>
    </div>
    <div role="group" aria-label={th ? "เลือกกราฟตลาด" : "Choose market chart"} className="grid grid-cols-2 gap-2.5 sm:gap-3 md:grid-cols-4 xl:gap-4">
      {benchmarks.map((item) => <BenchmarkCard key={item.symbol} item={item} snapshot={data?.[item.symbol]} loading={loading}
        selected={item === selected} onClick={() => select(item)} failed={failed} />)}
    </div>
    {missing && !!data && <p role="status" className="text-xs text-warning">{th ? "ข้อมูลบางตลาดไม่พร้อม ลองรีเฟรชอีกครั้ง" : "Some markets are unavailable. Refresh to retry."}</p>}
    <div className="grid gap-4 min-[900px]:grid-cols-[minmax(0,1.75fr)_minmax(320px,1fr)] xl:gap-5">
      <BenchmarkChart item={selected} snapshot={current} loading={loading} failed={failed} retry={retry} />
      <MarketMovers revision={revision} />
    </div>
  </section>;
}
