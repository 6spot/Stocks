import { X } from "lucide-react";
import { useEffect } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { ReportEvidence } from "@/api/schemas";
import { documentPath } from "@/lib/links";
import { cn } from "@/lib/utils";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Parallel evidence panel for the report page: a non-modal dialog pinned to
 * the right edge on lg+ (the article keeps scrolling under it) and a
 * full-width bottom drawer below that breakpoint — the switch is pure CSS, no
 * JS viewport branching. Entry and exit run the same path and curve, so the
 * panel reads as sliding in and out of the same edge; switching citations or
 * closing mid-flight interrupts the running animation from its current value.
 * `evidence` may be null while open: citations pointing at references the
 * report never saved open the panel with an explanatory body instead of
 * pretending the material does not exist.
 */
export function EvidencePanel({
  open,
  evidence,
  onClose,
  children,
}: {
  open: boolean;
  evidence: ReportEvidence | null;
  onClose: () => void;
  /** Panel body; receives the same evidence the citation resolved to. */
  children: (evidence: ReportEvidence) => React.ReactNode;
}) {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key={
            evidence
              ? `${evidence.document_id}:${evidence.chunk_id}`
              : "unresolved"
          }
          role="dialog"
          aria-label="证据面板"
          initial={
            reducedMotion ? { opacity: 0 } : { x: "100%", opacity: 0 }
          }
          animate={reducedMotion ? { opacity: 1 } : { x: 0, opacity: 1 }}
          exit={reducedMotion ? { opacity: 0 } : { x: "100%", opacity: 0 }}
          transition={{
            duration: reducedMotion ? 0.15 : 0.22,
            ease: EASE_OUT,
          }}
          className={cn(
            "fixed z-50 flex flex-col overflow-y-auto bg-popover/85 text-popover-foreground shadow-2xl outline-none ring-1 ring-foreground/10 backdrop-blur-xl",
            // Below lg: bottom drawer; lg+: right sheet.
            "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-2xl",
            "lg:inset-y-0 lg:right-0 lg:left-auto lg:bottom-auto lg:max-h-none lg:w-[min(30rem,90vw)] lg:rounded-none",
          )}
        >
          <div className="flex items-center justify-between gap-2 border-b border-border/60 px-4 py-3 lg:px-5">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Badge>证据</Badge>
              {evidence ? (
                <>
                  <Badge variant="outline">原始文档</Badge>
                  <span className="text-xs text-muted-foreground">
                    {evidence.document.source_id}
                  </span>
                  <Link
                    to={documentPath(evidence.document_id)}
                    className="text-xs font-medium text-primary underline-offset-4 hover:underline"
                  >
                    查看文档详情
                  </Link>
                </>
              ) : (
                <Badge variant="outline">引用未保存</Badge>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="关闭证据面板"
              onClick={onClose}
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <div className="min-h-0 flex-1 px-4 py-4 lg:px-5">
            {evidence ? (
              children(evidence)
            ) : (
              <div className="space-y-3 text-sm">
                <p>
                  正文引用指向的资料没有保存在本次证据包中，无法展示它的片段与原件。
                </p>
                <p className="text-xs text-muted-foreground">
                  这说明引用编号缺少对应的已保存片段；不能据此判断原始资料不存在。
                </p>
              </div>
            )}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
