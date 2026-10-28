import type { ReactNode } from "react";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

/**
 * Lightweight content block: title + optional description + hairline
 * separator + content. This is the replacement for Card-wrapped page
 * sections; nesting stays at page > section.
 */
export function Section({
  title,
  badge,
  description,
  actions,
  children,
  className,
  contentClassName,
}: {
  title: string;
  /** Nature badge (配置/执行/…) for mixed-nature pages, per the PRD vocabulary. */
  badge?: ReactNode;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  return (
    <section className={className}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-foreground">{title}</h2>
          {badge}
        </div>
        {actions ? (
          <div className="flex flex-wrap items-center gap-2">{actions}</div>
        ) : null}
      </div>
      {description ? (
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      <Separator className="mt-3" />
      <div className={cn("mt-4", contentClassName)}>{children}</div>
    </section>
  );
}
