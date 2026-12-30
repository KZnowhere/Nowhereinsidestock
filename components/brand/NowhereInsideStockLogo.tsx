import Link from "next/link";

export default function NowhereInsideStockLogo() {
  return (
    <Link href="/" aria-label="NowhereInsideStock home" className="inline-flex shrink-0 items-center gap-2.5">
      <svg viewBox="0 0 40 40" aria-hidden="true" className="size-8 sm:size-9">
        <rect width="40" height="40" rx="11" fill="rgb(var(--brand))" />
        <path d="M8 29V17l6-6v12zM26 29V17l6-6v12zM17 29V11l6 6v6z" fill="white" />
      </svg>
      <span className="text-[18px] font-bold leading-none tracking-[-.055em] text-ink sm:text-[21px]">
        Inside<span className="text-accent">Stock</span>
      </span>
    </Link>
  );
}
