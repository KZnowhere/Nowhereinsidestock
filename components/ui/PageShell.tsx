import type { ReactNode } from "react";

type PageShellProps = {
  children: ReactNode;
  className?: string;
  size?: "default" | "wide";
};

export function PageShell({ children, className = "", size = "default" }: PageShellProps) {
  return (
    <main className={`page-gutter min-w-0 py-5 sm:py-7 ${size === "wide" ? "workspace-width" : "max-w-6xl"} ${className}`}>
      {children}
    </main>
  );
}
