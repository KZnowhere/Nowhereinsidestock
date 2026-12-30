"use client";

import { Star } from "lucide-react";
import { useI18n } from "@/components/i18n/I18nProvider";
import { useWatchlistStore, type WatchlistItem } from "@/store/watchlist-store";

type Props = { stock: Omit<WatchlistItem, "addedAt">; compact?: boolean };

export function FavoriteButton({ stock, compact = false }: Props) {
  const isFav = useWatchlistStore((s) => s.isFavorite(stock.symbol));
  const toggle = useWatchlistStore((s) => s.toggleStock);
  const { locale } = useI18n();
  const aria = isFav
    ? (locale === "th" ? `นำ ${stock.symbol} ออกจากรายการติดตาม` : `Remove ${stock.symbol} from watchlist`)
    : (locale === "th" ? `เพิ่ม ${stock.symbol} ลงรายการติดตาม` : `Add ${stock.symbol} to watchlist`);

  return (
    <button type="button" title={aria} aria-label={aria} aria-pressed={isFav} onClick={() => toggle(stock)}
      className={`${compact ? "icon-button" : "btn-premium"} ${isFav ? "text-accent" : "text-muted"}`}>
      <Star size={17} fill={isFav ? "currentColor" : "none"} strokeWidth={1.8} />
      {!compact && (isFav ? (locale === "th" ? "บันทึกแล้ว" : "Saved") : (locale === "th" ? "บันทึก" : "Save"))}
    </button>
  );
}
