"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Bell, Menu, Moon, Sun, X } from "lucide-react";
import NowhereInsideStockLogo from "@/components/brand/NowhereInsideStockLogo";
import { LanguageSwitcher } from "@/components/i18n/LanguageSwitcher";
import { useI18n } from "@/components/i18n/I18nProvider";
import { SearchTriggerButton } from "@/components/ui/SearchTriggerButton";
import { useAlertStore } from "@/store/alert-store";
import { MarketClocks } from "./MarketClocks";
import { WorkspaceNav } from "./WorkspaceNav";

export default function Header({ initialDark }: { initialDark: boolean }) {
  const { locale, t } = useI18n();
  const [dark, setDark] = useState(initialDark);
  const drawer = useRef<HTMLDialogElement>(null);
  const hasUnread = useAlertStore((state) => state.events.some((event) => !event.read));
  const themeLabel = locale === "th"
    ? dark ? "ใช้โหมดสว่าง" : "ใช้โหมดมืด"
    : dark ? "Switch to light mode" : "Switch to dark mode";

  function toggleTheme() {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    document.cookie = `nis-theme=${next ? "dark" : "light"}; Path=/; Max-Age=31536000; SameSite=Lax`;
    setDark(next);
  }

  return <>
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[218px] flex-col overflow-y-auto border-r border-line bg-surface lg:flex xl:w-[232px]">
      <div className="flex min-h-[72px] items-center px-6"><NowhereInsideStockLogo /></div>
      <WorkspaceNav />
      <MarketClocks />
    </aside>
    <header className="sticky top-0 z-30 border-b border-line bg-surface">
      <div className="page-gutter workspace-width flex h-16 items-center gap-2 max-sm:px-2 sm:h-[72px] sm:gap-4">
        <button type="button" aria-label={t("nav.toggleMenu")} aria-haspopup="dialog" aria-controls="mobile-nav"
          onClick={() => drawer.current?.showModal()} className="icon-button lg:hidden"><Menu size={20} /></button>
        <div className="mr-auto lg:hidden"><NowhereInsideStockLogo /></div>
        <SearchTriggerButton />
        <div className="flex shrink-0 items-center sm:ml-auto sm:gap-1">
          <LanguageSwitcher />
          <span aria-hidden="true" className="mx-2 hidden h-5 w-px bg-line sm:block" />
          <button type="button" onClick={toggleTheme} title={themeLabel} aria-label={themeLabel} className="icon-button">
            {dark ? <Sun size={19} /> : <Moon size={19} />}
          </button>
          <Link href="/alerts" aria-label={t("nav.alerts")} title={t("nav.alerts")} className="icon-button relative max-[390px]:hidden">
            <Bell size={19} strokeWidth={1.8} />
            {hasUnread && <span className="absolute right-2 top-2 size-2 rounded-full bg-danger ring-2 ring-surface" />}
          </Link>
        </div>
      </div>
    </header>
    <dialog ref={drawer} id="mobile-nav" aria-label={t("nav.mobileMenu")}
      className="fixed inset-y-0 left-0 m-0 h-dvh max-h-dvh w-72 max-w-[90vw] overflow-y-auto overscroll-contain bg-surface text-ink backdrop:bg-black/45"
      onClick={(event) => { if (event.target === event.currentTarget) drawer.current?.close(); }}>
      <div className="flex min-h-full flex-col">
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3">
          <span onClick={() => drawer.current?.close()}><NowhereInsideStockLogo /></span>
          <button className="icon-button" aria-label={t("common.close")} onClick={() => drawer.current?.close()}><X size={20} /></button>
        </div>
        <WorkspaceNav onNavigate={() => drawer.current?.close()} />
        <Link className="nav-link mx-4" href="/disclaimer" onClick={() => drawer.current?.close()}>{t("nav.disclaimer")}</Link>
        <MarketClocks />
      </div>
    </dialog>
  </>;
}
