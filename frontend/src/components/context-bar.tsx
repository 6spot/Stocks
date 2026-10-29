import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useContextBarStore, type ContextBarKind } from "@/state/ui-store";

export interface ContextTrailItem {
  label: string;
  to?: string;
}

/**
 * Register this page's path and content nature with the sticky context bar.
 * The bar lives in the app shell; pages own their entry and clear it on
 * unmount, so navigating always swaps the whole trail atomically.
 */
export function useContextBar(
  trail: ContextTrailItem[],
  kind: ContextBarKind,
) {
  const setContextBar = useContextBarStore((s) => s.setContextBar);
  const clearContextBar = useContextBarStore((s) => s.clearContextBar);
  const trailKey = trail.map((item) => `${item.label}|${item.to ?? ""}`).join(">");
  useEffect(() => {
    setContextBar(trail, kind);
    return clearContextBar;
    // trailKey collapses the item array to a stable dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trailKey, kind, setContextBar, clearContextBar]);
}

/**
 * Sticky path-and-nature strip at the top of the content pane. Fixed against
 * the viewport so the trail stays visible at any scroll depth; translucent
 * material keeps long-form content reading as if it flows underneath.
 */
export function ContextBar() {
  const trail = useContextBarStore((s) => s.trail);
  const kind = useContextBarStore((s) => s.kind);
  if (!trail.length) {
    return null;
  }
  return (
    <div
      className={cn(
        "sticky top-0 z-20 -mx-4 mb-2 flex min-h-10 items-center gap-2 border-b border-border/60",
        "bg-background/80 px-4 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8",
      )}
    >
      <nav aria-label="面包屑" className="min-w-0 flex-1 text-xs">
        <ol className="flex items-center gap-x-1 whitespace-nowrap text-muted-foreground">
          {trail.map((item, index) => {
            const last = index === trail.length - 1;
            return (
              <li
                key={`${item.label}-${index}`}
                className="flex min-w-0 items-center gap-1"
              >
                {index > 0 ? (
                  <ChevronRight
                    aria-hidden="true"
                    className="size-3 shrink-0 text-muted-foreground/50"
                  />
                ) : null}
                {last || !item.to ? (
                  <span
                    aria-current={last ? "page" : undefined}
                    className={cn(
                      "truncate",
                      last ? "font-medium text-foreground" : undefined,
                    )}
                    title={item.label}
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.to}
                    className="rounded-sm underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      {kind ? <Badge variant="outline">{kind}</Badge> : null}
    </div>
  );
}
