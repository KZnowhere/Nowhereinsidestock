"use client";

import { Globe2 } from "lucide-react";
import { useI18n } from "./I18nProvider";

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useI18n();
  const nextLocale = locale === "en" ? "th" : "en";
  const label = `${t("language.label")} · ${nextLocale === "th" ? t("language.thai") : t("language.english")}`;
  return (
    <button type="button" onClick={() => setLocale(nextLocale)} aria-label={label} title={label}
      className="inline-flex h-10 min-w-9 items-center justify-center gap-2 rounded-lg px-1 text-[13px] font-semibold text-secondary transition hover:bg-elevated hover:text-accent sm:px-3">
      <Globe2 size={18} className="hidden sm:block" strokeWidth={1.8} />
      {locale.toUpperCase()}
    </button>
  );
}
