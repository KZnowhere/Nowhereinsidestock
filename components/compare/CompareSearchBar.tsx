"use client";

import { Search } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";

export function CompareSearchBar({ query, onChange, loading }: { query: string; onChange: (value: string) => void; loading: boolean }) {
  const { locale, t } = useI18n();
  return (
    <div className="relative">
      <Search size={18} className="pointer-events-none absolute left-3.5 top-[15px] text-muted" />
      <input aria-label={t("compare.searchPlaceholder")} value={query} onChange={(e) => onChange(e.target.value)} placeholder={t("compare.searchPlaceholder")} className="h-12 w-full rounded-xl border border-line bg-elevated pl-11 pr-3 text-sm uppercase text-ink outline-none transition placeholder:normal-case placeholder:text-muted focus:border-accent/60 focus:ring-2 focus:ring-accent/15" />
      {loading && <p className="mt-2 text-xs text-secondary">{locale === "th" ? "กำลังค้นหา…" : "Searching…"}</p>}
    </div>
  );
}
