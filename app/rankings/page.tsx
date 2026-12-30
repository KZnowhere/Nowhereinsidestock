import Link from "next/link";
import { Activity, ArrowUpRight, Building2, ChartColumnIncreasing, Cpu, Landmark, Layers, ShieldCheck, TrendingDown, TrendingUp, Zap } from "lucide-react";
import { PageShell } from "@/components/ui/PageShell";
import { getServerI18n } from "@/lib/i18n/server";

const groups = [
  {
    en: "U.S. market screens", th: "คัดกรองตลาดสหรัฐฯ",
    lists: [
      { slug: "top-gainers", icon: TrendingUp, en: ["Top Gainers", "Largest percentage gains today"], th: ["หุ้นขึ้นสูงสุด", "เรียงตามเปอร์เซ็นต์ที่เพิ่มขึ้นรายวัน"] },
      { slug: "top-losers", icon: TrendingDown, en: ["Top Losers", "Largest percentage declines today"], th: ["หุ้นลงสูงสุด", "เรียงตามเปอร์เซ็นต์ที่ลดลงรายวัน"] },
      { slug: "most-active", icon: Activity, en: ["Most Active", "Stocks with high trading activity"], th: ["ซื้อขายคึกคักที่สุด", "หุ้นที่มีการซื้อขายคึกคักจาก Yahoo"] },
      { slug: "highest-market-cap", icon: Building2, en: ["Highest Market Cap", "Largest companies by market value"], th: ["มูลค่าตลาดสูงสุด", "เรียงตามมูลค่าหลักทรัพย์ตามราคาตลาด"] },
      { slug: "highest-volume", icon: ChartColumnIncreasing, en: ["Highest Volume", "Most shares traded in the group"], th: ["ปริมาณซื้อขายสูงสุด", "เรียงตามจำนวนหุ้นที่ซื้อขายในกลุ่ม"] }
    ]
  },
  {
    en: "Curated lists", th: "กลุ่มหุ้นคัดเลือก",
    lists: [
      { slug: "thai-stocks", icon: Landmark, en: ["Thai Stocks", "Selected large companies on the SET"], th: ["หุ้นไทย", "หุ้นขนาดใหญ่ที่คัดเลือกจากตลาดหลักทรัพย์ไทย"] },
      { slug: "magnificent-seven", icon: Layers, en: ["Magnificent Seven", "Daily performance of seven U.S. tech leaders"], th: ["Magnificent Seven", "ผลตอบแทนรายวันของหุ้นเทคโนโลยีสหรัฐฯ 7 ตัว"] },
      { slug: "ai-tech", icon: Cpu, en: ["AI / Tech", "AI and technology stocks by daily change"], th: ["AI / Tech", "การเปลี่ยนแปลงรายวันของหุ้น AI และเทคโนโลยี"] },
      { slug: "strongest-momentum", icon: Zap, en: ["Strongest Momentum", "Momentum ranked by signed MACD score"], th: ["โมเมนตัมแข็งแรงที่สุด", "เรียงตามคะแนนโมเมนตัมจาก MACD"] },
      { slug: "lowest-volatility", icon: ShieldCheck, en: ["Lowest Volatility", "Annualized volatility over 60 daily returns"], th: ["ความผันผวนต่ำสุด", "ความผันผวนรายปีจากผลตอบแทน 60 วัน"] }
    ]
  }
] as const;

export default async function RankingsPage() {
  const { locale, t } = await getServerI18n();
  return (
    <PageShell size="wide" className="space-y-6">
      <div>
        <p className="section-kicker">Yahoo Finance</p>
        <h1 className="mt-2 text-2xl font-bold sm:text-3xl">{t("rankings.title")}</h1>
        <p className="mt-1.5 max-w-2xl text-sm text-muted">{t("rankings.description")}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        {groups.map((group) => (
          <section key={group.en} className="panel">
            <h2 className="px-4 py-5 text-lg font-semibold sm:px-5">{group[locale]}</h2>
            {group.lists.map(({ icon: Icon, ...item }) => {
              const [title, description] = item[locale];
              const color = item.slug === "top-losers" ? "bg-danger/10 text-danger" : item.slug === "top-gainers" ? "bg-success/10 text-success" : "bg-accent/10 text-accent";
              return <Link key={item.slug} href={`/rankings/${item.slug}`}
                className="group flex items-center gap-3 border-t border-line p-4 transition-colors last:rounded-b-2xl hover:bg-elevated sm:px-5">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${color}`}><Icon size={19} /></span>
                <div>
                  <h3 className="text-sm font-semibold group-hover:text-accent">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-muted">{description}</p>
                </div>
                <ArrowUpRight size={17} className="ml-auto shrink-0 text-muted group-hover:text-accent" />
              </Link>;
            })}
          </section>
        ))}
      </div>
    </PageShell>
  );
}
