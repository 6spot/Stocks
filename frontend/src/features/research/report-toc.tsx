import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  label: string;
}

/**
 * Sticky document outline for the report page (lg+ only; hidden below by CSS).
 * IntersectionObserver only tracks which outline entry is active; clicks use
 * native smooth scrolling, which reduced-motion downgrades to instant jumps
 * via the global `scroll-behavior: auto` rule.
 */
export function ReportToc({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = useState(items[0]?.id ?? "");
  const idsRef = useRef(items.map((item) => item.id));
  const lastIdRef = useRef(activeId);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());

  useEffect(() => {
    const ids = idsRef.current;
    if (!ids.length || typeof IntersectionObserver === "undefined") {
      return undefined;
    }
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.intersectionRatio);
          } else {
            visible.delete(entry.target.id);
          }
        }
        // Topmost visible section wins; fall back to the last heading above
        // the viewport so the outline never empties between short sections.
        const current =
          ids.find((id) => visible.has(id)) ??
          ids.filter((id) => {
            const element = document.getElementById(id);
            return element && element.getBoundingClientRect().top < 0;
          }).at(-1) ??
          ids[0];
        if (current !== lastIdRef.current) {
          lastIdRef.current = current;
          setActiveId(current);
        }
      },
      // Deliberately coarse: the outline tracks section membership, not the
      // scroll pixel, so a thin band at the top of the viewport decides.
      { rootMargin: "0px 0px -85% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) {
        observer.observe(element);
      }
    }
    return () => observer.disconnect();
  }, []);

  function scrollTo(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <nav aria-label="报告目录" className="space-y-1 text-sm">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <a
            key={item.id}
            ref={(node) => {
              if (node) {
                linkRefs.current.set(item.id, node);
              } else {
                linkRefs.current.delete(item.id);
              }
            }}
            href={`#${item.id}`}
            aria-current={active ? "location" : undefined}
            onClick={(event) => {
              event.preventDefault();
              scrollTo(item.id);
            }}
            className={cn(
              "block border-l-2 py-1 pl-3 leading-snug text-muted-foreground transition-colors duration-150 hover:border-border hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active
                ? "border-primary font-medium text-foreground"
                : "border-transparent",
            )}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
