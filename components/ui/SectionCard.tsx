import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

type SectionCardProps<T extends ElementType> = {
  as?: T;
  children: ReactNode;
  className?: string;
  variant?: "default" | "quiet" | "danger";
} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;

export function SectionCard<T extends ElementType = "section">({
  as,
  children,
  className = "",
  variant = "default",
  ...props
}: SectionCardProps<T>) {
  const Component = as ?? "section";

  const variantClass =
    variant === "danger"
      ? "border-danger/20 bg-danger/5"
      : variant === "quiet"
        ? "border-line bg-elevated"
        : "border-line bg-surface";

  return (
    <Component
      className={`min-w-0 rounded-2xl border p-4 shadow-card sm:p-5 ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
