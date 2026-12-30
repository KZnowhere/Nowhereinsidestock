// Stable, local initials keep stock lists readable without a logo service.
const colors = ["#2657c7", "#107862", "#246584", "#bd3a50", "#a85226", "#283449", "#1b7489"];

export function SymbolMark({ symbol }: { symbol: string }) {
  const label = symbol.replace(/[^A-Z0-9]/gi, "").slice(0, 2);
  const color = Array.from(symbol).reduce((sum, char) => (31 * sum + char.charCodeAt(0)) >>> 0, 0);
  return <span aria-hidden="true" className="inline-flex size-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold tracking-tight text-white"
    style={{ backgroundColor: colors[color % colors.length] }}>{label}</span>;
}
