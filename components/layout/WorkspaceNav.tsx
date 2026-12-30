"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight, Bell, BriefcaseBusiness, Calculator, ChartColumnIncreasing,
  LayoutGrid, ScanLine, ShieldCheck, Star
} from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useWatchlistStore } from "@/store/watchlist-store";
import { useAlertStore } from "@/store/alert-store";

export function WorkspaceNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { t, locale } = useI18n();
  const th = locale === "th";
  const saved = useWatchlistStore((state) => state.watchlist.length);
  const unread = useAlertStore((state) => state.events.filter((event) => !event.read).length);
  const groups = [
    {
      title: th ? "ตลาด" : "Markets",
      items: [
        { href: "/", label: th ? "ภาพรวม" : "Overview", icon: LayoutGrid },
        { href: "/rankings", label: t("nav.rankings"), icon: ChartColumnIncreasing },
        { href: "/screener", label: t("nav.screener"), icon: ScanLine },
        { href: "/compare", label: t("nav.compare"), icon: ArrowLeftRight }
      ]
    },
    {
      title: th ? "พื้นที่ของฉัน" : "My workspace",
      items: [
        { href: "/watchlist", label: t("nav.watchlist"), icon: Star, count: saved },
        { href: "/portfolio", label: t("nav.portfolio"), icon: BriefcaseBusiness },
        { href: "/alerts", label: t("nav.alerts"), icon: Bell, count: unread }
      ]
    },
    {
      title: th ? "เครื่องมือ" : "Tools",
      items: [
        { href: "/tools/fair-value", label: th ? "มูลค่าเหมาะสม" : "Fair value", icon: Calculator },
        { href: "/tools/risk-planner", label: th ? "วางแผนความเสี่ยง" : "Risk planner", icon: ShieldCheck }
      ]
    }
  ];

  return <nav aria-label={t(onNavigate ? "nav.mobileMenu" : "nav.primary")} className="space-y-6 px-4 py-5">
    {groups.map((group) => <div key={group.title}>
      <p className="section-kicker mb-2 px-3.5">{group.title}</p>
      <div className="space-y-1">
        {group.items.map((item) => {
          const active = item.href === pathname || (item.href !== "/" && pathname.startsWith(`${item.href}/`));
          return <Link key={item.href} href={item.href} onClick={onNavigate} aria-current={active ? "page" : undefined} className="nav-link">
            <item.icon aria-hidden="true" size={19} strokeWidth={active ? 2.15 : 1.8} />
            {item.label}
            {"count" in item && !!item.count && <span className="ml-auto rounded-md bg-accent/10 px-1.5 py-0.5 text-xs font-semibold text-accent">{item.count}</span>}
          </Link>;
        })}
      </div>
    </div>)}
  </nav>;
}
