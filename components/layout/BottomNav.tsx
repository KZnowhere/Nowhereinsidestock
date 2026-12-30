"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeftRight, LayoutGrid, ChartColumnIncreasing, Search, Star } from "lucide-react";
import { useSearchStore } from "@/store/search-store";
import { useI18n } from "@/components/i18n/I18nProvider";

const items = [
  { href: "/", label: "nav.home", icon: LayoutGrid },
  { href: "/rankings", label: "nav.rankings", icon: ChartColumnIncreasing },
  { href: "/watchlist", label: "nav.watchlist", icon: Star },
  { href: "/compare", label: "nav.compare", icon: ArrowLeftRight }
] as const;

export function BottomNav() {
  const pathname = usePathname();
  const open = useSearchStore((state) => state.open);
  const { t, locale } = useI18n();
  return <nav aria-label={t("nav.mobileBottom")}
    className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 items-center border-t border-line bg-surface px-1 pb-[env(safe-area-inset-bottom)] md:hidden">
    {items.map(({ href, label, icon: Icon }, index) => {
      const active = pathname === href || (href !== "/" && pathname.startsWith(href));
      return <Link key={href} href={href} aria-current={active ? "page" : undefined}
        className={`flex min-h-16 flex-col items-center justify-center gap-1 text-center text-[10px] font-medium ${index === 2 ? "col-start-4" : ""} ${active ? "text-accent" : "text-muted"}`}>
        <Icon size={19} strokeWidth={active ? 2.3 : 1.8} />
        {locale === "th" && index === 2 ? "ติดตาม" : t(label)}
      </Link>;
    })}
    <button type="button" className="col-start-3 row-start-1 flex size-11 items-center justify-center justify-self-center rounded-2xl bg-brand text-white"
      aria-label={t("nav.search")} onClick={open}><Search size={20} /></button>
  </nav>;
}
