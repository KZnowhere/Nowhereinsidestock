"use client";

import { Search } from "lucide-react";
import { useSearchStore } from "@/store/search-store";
import { useI18n } from "@/components/i18n/I18nProvider";

export function SearchTriggerButton() {
  const open = useSearchStore((state) => state.open);
  const { t } = useI18n();
  return (
    <button type="button" onClick={open} aria-label={t("nav.searchStocks")} aria-keyshortcuts="Control+k Meta+k"
      className="group flex h-10 w-10 min-w-0 items-center justify-center gap-2.5 rounded-xl border border-transparent text-muted transition-colors hover:bg-elevated hover:text-accent sm:w-full sm:max-w-md sm:justify-start sm:border-line sm:bg-elevated sm:px-3.5 sm:hover:border-accent/40">
      <Search size={18} strokeWidth={1.9} className="shrink-0" />
      <span className="hidden flex-1 truncate text-left text-[13px] sm:block">{t("home.searchPlaceholder")}</span>
      <kbd className="hidden shrink-0 rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-[11px] font-medium md:block">Ctrl K</kbd>
    </button>
  );
}
