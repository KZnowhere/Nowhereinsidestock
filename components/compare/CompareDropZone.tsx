"use client";

import { useI18n } from "@/components/i18n/I18nProvider";

export function CompareDropZone({ selected, onRemove, onDropSymbol, onClearAll }: { selected: string[]; onRemove: (s: string) => void; onDropSymbol: (s: string) => void; onClearAll: () => void }) {
  const { locale, t } = useI18n();
  return (
    <section onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); onDropSymbol(e.dataTransfer.getData("text/plain")); }} className="mt-4 rounded-xl border border-line bg-surface p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-medium text-ink">{locale === "th" ? "เพิ่มหุ้น 2–4 ตัวเพื่อเปรียบเทียบ" : "Add 2–4 stocks for comparison"}</p>
        <p className="text-xs text-muted">{locale === "th" ? "เลือกแล้ว" : "Selected"} {selected.length}/4</p>
      </div>
      {selected.length > 0 && <div className="mt-3 flex flex-wrap items-center gap-2">
        {selected.map((symbol) => <span key={symbol} className="inline-flex items-center gap-2 rounded-full border border-line bg-elevated px-3 py-1.5 text-xs font-semibold text-ink">{symbol}<button type="button" aria-label={`${t("common.remove")} ${symbol}`} onClick={() => onRemove(symbol)} className="text-danger">×</button></span>)}
        <button type="button" onClick={onClearAll} className="ml-auto text-xs font-semibold text-secondary underline underline-offset-4">{t("compare.clearAll")}</button>
      </div>}
    </section>
  );
}
