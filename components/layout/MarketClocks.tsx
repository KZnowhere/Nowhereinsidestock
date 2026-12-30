"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@/components/i18n/I18nProvider";

const cities = [
  { en: "New York", th: "นิวยอร์ก", zone: "America/New_York" },
  { en: "Bangkok", th: "กรุงเทพฯ", zone: "Asia/Bangkok" }
].map((city) => ({
  ...city, time: new Intl.DateTimeFormat("en-GB", { timeZone: city.zone, hour: "2-digit", minute: "2-digit" })
}));

export function MarketClocks() {
  const [now, setNow] = useState<Date>();
  const { locale } = useI18n();
  useEffect(() => {
    let timer: number;
    function tick() {
      setNow(new Date());
      timer = window.setTimeout(tick, 60000 - Date.now() % 60000);
    }
    tick();
    return () => clearTimeout(timer);
  }, []);

  return <div className="relative mt-auto pt-10">
    <svg className="pointer-events-none absolute inset-x-0 bottom-0 w-full text-accent" viewBox="0 0 232 100" aria-hidden="true" fill="none">
      {Array.from({ length: 24 }, (_, i) => <path key={i} stroke="currentColor" strokeOpacity=".15" strokeWidth=".7"
        d={`M -8 ${58 + i * 2} C 75 ${5 + i * 5}, 118 ${158 - i * 3}, 251 ${17 + i * 3}`} />)}
    </svg>
    <div className="relative space-y-3 border-t border-line px-6 pb-20 pt-5">
      <p className="section-kicker">{locale === "th" ? "เวลาท้องถิ่น" : "Market clocks"}</p>
      {cities.map((city, index) => <div key={city.zone} className="flex items-center gap-2.5 text-[13px] text-secondary">
        <span className="size-3.5 overflow-hidden rounded-full ring-1 ring-line" aria-hidden="true">
          {index === 0 ? <svg viewBox="0 0 16 16"><rect width="16" height="16" fill="#fff" />
            <path d="M0 2H16M0 5H16M0 8H16M0 11H16M0 14H16" stroke="#d74852" strokeWidth="1.5" /><path fill="#364c98" d="M0 0H8V9H0z" /></svg>
            : <svg viewBox="0 0 16 16"><rect width="16" height="16" fill="#e8374e" /><path stroke="white" strokeWidth="10" d="M0 8H16" /><path stroke="#2f4083" strokeWidth="5" d="M0 8H16" /></svg>}
        </span>
        {city[locale]}
        <time className="ml-auto font-semibold text-ink">{now ? city.time.format(now) : "–"}</time>
      </div>)}
    </div>
  </div>;
}
