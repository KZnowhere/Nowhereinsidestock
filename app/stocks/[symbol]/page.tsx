"use client";

import { normalizeSymbol } from "@/lib/services/market-errors";
import { useMarketQuotes } from "@/lib/client/use-market-quotes";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useResearchStore } from "@/store/research-store";
import { StockDetailPreviewTabs } from "@/components/stocks/StockDetailPreviewTabs";
import { ErrorState } from "@/components/ui/ErrorState";
import { LoadingSkeleton } from "@/components/ui/LoadingSkeleton";
import { PageShell } from "@/components/ui/PageShell";
import { useI18n } from "@/components/i18n/I18nProvider";

// Client-side route params can still contain escaped ^ and = characters.
function readTicker(segment: string) {
  try {
    return normalizeSymbol(decodeURIComponent(segment));
  } catch {
    return "";
  }
}

export default function StockDetailPage() {
  const params = useParams<{ symbol: string }>();
  const symbol = readTicker(params.symbol);
  const { quotes, errors, refreshing, refresh: loadQuote } = useMarketQuotes(symbol ? [symbol] : [], "detail", 120_000);
  const data = quotes[symbol];
  const { locale } = useI18n();
  const error = symbol ? errors[symbol] : locale === "th" ? "ชื่อย่อหลักทรัพย์ไม่ถูกต้อง" : "Invalid stock symbol.";

  const visit = useResearchStore((state) => state.visit);
  const viewed = data?.symbol;
  const name = data?.name;
  useEffect(() => {
    if (viewed) visit({ symbol: viewed, name });
  }, [viewed, name, visit]);

  return (
    <PageShell size="wide" className="space-y-5">
      {!data && !error ? <LoadingSkeleton label={locale === "th" ? `กำลังโหลด ${symbol}` : `Loading ${symbol}`} /> : null}
      {error && !data ? <ErrorState message={error} onRetry={symbol ? () => void loadQuote() : undefined} /> : null}
      {error && data ? <div className="rounded-xl border border-warning/20 bg-warning/5 px-4 py-3 text-sm text-warning">{locale === "th" ? `รีเฟรชไม่สำเร็จ: ${error} กำลังแสดงข้อมูลล่าสุดที่โหลดสำเร็จ` : `Refresh failed: ${error}. Showing the last successful snapshot.`}</div> : null}
      {data && <StockDetailPreviewTabs key={symbol} data={data} onRefresh={() => void loadQuote()} refreshing={refreshing} />}
    </PageShell>
  );
}
