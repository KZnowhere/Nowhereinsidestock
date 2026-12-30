"use client";

import Link from "next/link";
import { useId, useState, type PointerEvent } from "react";
import { ArrowDownRight, ArrowUpRight, ChartNoAxesCombined, RefreshCw } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { inPeriod, movement, periods, type Benchmark, type BenchmarkSnapshot, type Observation, type Period } from "@/lib/finance/benchmarks";
import type { Locale } from "@/lib/i18n/config";

type InstrumentProps = {
  item: Benchmark;
  snapshot?: BenchmarkSnapshot;
  loading: boolean;
  failed?: boolean;
};

function marketDate(date: string, locale: Locale, withYear = false) {
  return new Date(date).toLocaleDateString(locale === "th" ? "th-TH" : "en-US", {
    timeZone: "UTC", month: "short", day: "numeric", year: withYear ? "numeric" : undefined
  });
}

function number(value: number, digits = 2, showSign = false) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits, maximumFractionDigits: digits, signDisplay: showSign ? "exceptZero" : "auto"
  });
}

function InstrumentMark({ symbol }: { symbol: Benchmark["symbol"] }) {
  const frame = "flex size-6 shrink-0 items-center justify-center rounded-full";
  if (symbol === "^GSPC") return <span aria-hidden="true" className={`${frame} bg-[#cf2840] text-white text-[9px] font-extrabold tracking-tighter`}>S&amp;P</span>;
  if (symbol === "^IXIC") return <span aria-hidden="true" className={`${frame} bg-[#087d98] text-white`}>
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d="M0 13 4 3h3l-4 10zm5.3 0 4-10h3l-4 10zm5.2 0 4-10h1.4v4l-2.4 6z"/></svg>
  </span>;
  if (symbol === "TDEX.BK") return <span aria-hidden="true" className={`${frame} bg-[#f6ad2f] text-[#442700] text-[11px] font-extrabold`}>50</span>;
  return <span aria-hidden="true" className={`${frame} bg-[#107568] text-white text-sm font-bold`}>$</span>;
}

function curve(points: Observation[], min: number, max: number) {
  return points.map(({ close }, index) => {
    const x = 1000 * index / (points.length - 1);
    const y = max > min ? 200 * (max - close) / (max - min) : 100;
    return `${index ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join("");
}

function PriceLine({ path, small = false }: { path: string; small?: boolean }) {
  const id = useId();
  return <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="size-full overflow-visible" aria-hidden="true">
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="currentColor" stopOpacity={small ? 0.2 : 0.24} />
        <stop offset="100%" stopColor="currentColor" stopOpacity="0.01" />
      </linearGradient>
    </defs>
    <path d={`${path}L1000 200H0Z`} fill={`url(#${id})`} />
    <path d={path} vectorEffect="non-scaling-stroke" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth={small ? 1.65 : 2.4} fill="none" />
  </svg>;
}

function changeColor(value?: number) {
  return !value ? "text-muted" : value < 0 ? "text-danger" : "text-success";
}

export function BenchmarkCard({ item, snapshot, selected, onClick, loading, failed }: InstrumentProps & { selected: boolean; onClick: () => void }) {
  const { locale, t } = useI18n();
  const th = locale === "th";
  const recent = inPeriod(snapshot?.points ?? [], "1M");
  const values = recent.map((point) => point.close);
  const last = recent.at(-1);
  const change = movement(snapshot?.points.slice(-2) ?? []);
  const Arrow = change && change.percent < 0 ? ArrowDownRight : ArrowUpRight;
  const stale = snapshot?.stale || (snapshot && failed);
  const description = last ? `${marketDate(last.date, locale, true)} · ${th ? "เปลี่ยนแปลงรายวัน · กราฟ 1 เดือน" : "Daily change · 1 month chart"}` : undefined;

  return <button type="button" aria-pressed={selected} aria-controls="benchmark-chart" title={description} onClick={onClick}
    className={`benchmark relative flex min-h-[109px] min-w-0 flex-col items-start justify-between overflow-hidden rounded-2xl border p-3 text-left transition-colors sm:min-h-[124px] sm:p-4 xl:px-5 ${selected
      ? "border-brand bg-brand text-white shadow-[0_5px_14px_rgb(41_84_231/0.15)]"
      : "border-line bg-surface text-ink shadow-card hover:border-accent/50"}`}>
    <span className="flex w-full flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-semibold sm:text-sm">
      <InstrumentMark symbol={item.symbol} />{item.name}
      {stale ? <span className={`ml-auto text-[10px] ${selected ? "text-white" : "text-warning"}`}>{th ? "ข้อมูลเก่า" : "Stale"}</span>
        : last && <time dateTime={last.date} className={`benchmark-date ml-auto text-[11px] font-medium ${selected ? "text-white/90" : "text-muted"}`}>{marketDate(last.date, locale)}</time>}
    </span>
    {last ? <>
      <span className="benchmark-price mt-2 text-xl font-bold leading-tight tracking-[-.035em]">
        {item.symbol === "TDEX.BK" && "฿"}{number(last.close, item.symbol === "THB=X" ? 3 : 2)}
      </span>
      <span className={`mt-1 flex items-center gap-0.5 text-xs font-semibold ${selected ? "text-white" : changeColor(change?.percent)}`}>
        {change && change.percent !== 0 && <Arrow aria-hidden="true" size={14} strokeWidth={2.5} />}
        {change ? `${number(change.percent, 2, true)}%` : "—"}
        <span className="sr-only">{description}</span>
      </span>
      {recent.length > 1 && <span className={`benchmark-spark absolute bottom-3 right-3 h-5 w-[34%] sm:bottom-4 sm:right-4 ${selected ? "text-white" : changeColor(change?.percent)}`}>
        <PriceLine small path={curve(recent, Math.min(...values), Math.max(...values))} />
      </span>}
    </> : loading ? <span aria-label={t("common.loading")} className="mt-3 h-10 w-3/5 animate-pulse rounded-lg bg-current opacity-10" />
      : <span className="text-sm">{th ? "ไม่มีข้อมูล" : "Unavailable"}</span>}
  </button>;
}

function InteractivePlot({ points, digits }: { points: Observation[]; digits: number }) {
  const { locale } = useI18n();
  const [cursor, setCursor] = useState<number>();
  const values = points.map((point) => point.close);
  const high = Math.max(...values);
  const low = Math.min(...values);
  const pad = (high - low) * 0.12 || high * 0.01;
  const min = low - pad;
  const max = high + pad;
  const last = points.length - 1;
  const index = Math.min(cursor ?? last, last);
  const point = points[index];
  const x = index / last * 100;
  const y = (max - point.close) / (max - min) * 100;
  const hint = `${marketDate(point.date, locale, true)} · ${number(point.close, digits)}`;

  function inspect(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setCursor(Math.max(0, Math.min(last, Math.round((event.clientX - left) / width * last))));
  }

  return <div className="mb-8 mt-6 flex min-h-[186px] flex-1 gap-3 sm:min-h-[204px]">
    <div className="relative flex-1 text-accent">
      {[0, 1, 2, 3, 4].map((i) => <div key={i} aria-hidden="true" style={{ top: `${i * 25}%` }} className="absolute inset-x-0 border-t border-dashed border-line" />)}
      <div className="absolute inset-0"><PriceLine path={curve(points, min, max)} /></div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 border-t border-dashed border-accent/40" style={{ top: `${y}%` }} />
      {cursor !== undefined && <>
        <div className="pointer-events-none absolute inset-y-0 border-l border-dashed border-muted/70" style={{ left: `${x}%` }} />
        <div className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg bg-ink px-2.5 py-2 text-[11px] font-semibold text-surface shadow-card"
          style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-${x}%, ${y < 32 ? "14px" : "calc(-100% - 14px)"})` }}>
          {hint}
        </div>
      </>}
      <div aria-hidden="true" className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-accent ring-4 ring-accent/15"
        style={{ left: `${x}%`, top: `${y}%` }} />
      <div role="slider" aria-label={locale === "th" ? "ดูราคาปิดตามวัน" : "Inspect daily close"} aria-valuetext={hint}
        aria-valuenow={index} aria-valuemin={0} aria-valuemax={last} tabIndex={0}
        onPointerMove={inspect}
        onPointerDown={inspect}
        onPointerCancel={() => setCursor(undefined)}
        onPointerLeave={(event) => { if (event.pointerType !== "touch") setCursor(undefined); }}
        onBlur={() => setCursor(undefined)}
        onKeyDown={(event) => {
          switch (event.key) {
            case "ArrowDown": case "ArrowLeft": setCursor(Math.max(0, index - 1)); break;
            case "ArrowUp": case "ArrowRight": setCursor(Math.min(last, index + 1)); break;
            case "Home": setCursor(0); break;
            case "End": setCursor(last); break;
            case "Escape": setCursor(undefined); break;
            default: return;
          }
          event.preventDefault();
        }}
        className="absolute inset-0 touch-pan-y cursor-crosshair" />
      <div className="absolute inset-x-0 top-full mt-3 flex justify-between text-[11px] font-medium text-muted" aria-hidden="true">
        {Array.from({ length: Math.min(5, points.length) }, (_, i) => {
          const tick = points[Math.round(i * last / Math.min(4, last))];
          return <span key={tick.date} className={i % 2 && points.length >= 5 ? "hidden sm:block" : ""}>{marketDate(tick.date, locale)}</span>;
        })}
      </div>
    </div>
    <div className="relative w-14 text-right text-[11px] font-medium text-muted sm:w-[62px]" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((i) => <span key={i} className="absolute right-0 -translate-y-1/2" style={{ top: `${i * 25}%` }}>
        {number(max - (max - min) * i / 4, max > 1000 && high - low > 10 ? 0 : digits)}
      </span>)}
    </div>
  </div>;
}

export function BenchmarkChart({ item, snapshot, loading, failed, retry }: InstrumentProps & { retry: () => void }) {
  const { locale, t } = useI18n();
  const [period, setPeriod] = useState<Period>("6M");
  const th = locale === "th";
  const points = inPeriod(snapshot?.points ?? [], period);
  const last = points.at(-1);
  const change = movement(points);
  const digits = item.symbol === "THB=X" ? 3 : 2;
  const stale = snapshot?.stale || failed;
  const href = `/stocks/${encodeURIComponent(item.symbol)}`;

  return <section id="benchmark-chart" className="panel flex min-h-[384px] flex-col p-4 sm:p-5 xl:p-6" aria-busy={loading}>
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold">{item.name}</h2>
        <span className="rounded-md bg-elevated px-2 py-1 text-[11px] font-medium text-muted">{item.symbol}</span>
      </div>
      <div role="group" aria-label={th ? "ช่วงเวลา" : "Chart period"} className="flex max-w-full items-center rounded-[10px] bg-elevated p-1 max-sm:w-full">
        {(Object.keys(periods) as Period[]).map((value) => <button key={value} type="button" onClick={() => setPeriod(value)}
          aria-pressed={period === value} className="segment flex-1 px-2.5 max-sm:min-h-9 xl:px-3">{value}</button>)}
      </div>
    </div>
    {last && <div className="mt-2 flex flex-wrap items-baseline gap-x-2 sm:gap-x-3 gap-y-1">
      <span className="text-[26px] font-semibold tracking-[-.04em] sm:text-3xl">{item.symbol === "TDEX.BK" && "฿"}{number(last.close, digits)}</span>
      {change && <span className={`text-[13px] font-semibold ${changeColor(change.percent)}`}>
        {number(change.delta, digits, true)} ({number(change.percent, 2, true)}%)
      </span>}
      <span className="hidden text-xs text-muted min-[390px]:inline">{period}</span>
    </div>}
    {points.length > 1 ? <InteractivePlot key={`${item.symbol}-${period}`} points={points} digits={digits} />
      : loading ? <div role="status" className="my-5 flex-1 animate-pulse rounded-xl bg-elevated"><span className="sr-only">{t("common.loading")}</span></div>
      : <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3 py-6 text-center text-sm text-muted">
        <ChartNoAxesCombined size={30} className="text-accent" />
        {th ? "ข้อมูลไม่เพียงพอสำหรับกราฟนี้" : "Insufficient data for this chart."}
        <button type="button" className="btn-premium" onClick={retry}><RefreshCw size={14} />{t("common.retry")}</button>
      </div>}
    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 text-xs text-muted">
      <span>
        {last && stale && <span className="mr-1 font-semibold text-warning">{th ? "ข้อมูลเก่า ·" : "Stale ·"}</span>}
        {last ? `${th ? "ราคาปิด" : "Close"} · ${marketDate(last.date, locale, true)}` : "Yahoo Finance"}
      </span>
      <Link href={href} className="inline-flex items-center gap-1 font-semibold text-accent hover:underline">
        {th ? "ดูบทวิเคราะห์" : "View analysis"} <ArrowUpRight size={15} />
      </Link>
    </div>
  </section>;
}
