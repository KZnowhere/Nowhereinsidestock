import { Star } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  title: string;
  description: string;
  actions?: ReactNode;
};

export function EmptyState({ title, description, actions }: EmptyStateProps) {
  return (
    <div className="panel flex flex-col items-center px-4 py-10 text-center sm:py-16">
      <div className="mb-5 flex size-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <Star size={26} />
      </div>
      <h2 className="text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {actions ? (
        <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}
