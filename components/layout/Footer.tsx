"use client";

import Link from "next/link";
import { useI18n } from "@/components/i18n/I18nProvider";

export default function Footer() {
  const { t } = useI18n();
  return (
    <footer className="page-gutter workspace-width mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line py-6 text-xs leading-5 text-muted">
        <div>
          <p className="font-semibold text-secondary">NowhereInsideStock <span className="px-1 text-muted">/</span> <a href="https://nowheredev.vercel.app/" target="_blank" rel="noopener noreferrer" className="hover:text-accent">NowhereDEV</a></p>
          <p>{t("footer.marketDisclaimer")}</p>
        </div>
        <nav className="flex flex-wrap gap-x-4 gap-y-1">
          <Link href="/privacy" className="hover:text-accent">{t("nav.privacy")}</Link>
          <Link href="/terms" className="hover:text-accent">{t("nav.terms")}</Link>
          <Link href="/disclaimer" className="hover:text-accent">{t("nav.disclaimer")}</Link>
          <a href="https://github.com/KZnowhere/Nowhereinsidestock" target="_blank" rel="noopener noreferrer" className="hover:text-accent">GitHub</a>
        </nav>
      </div>
    </footer>
  );
}
