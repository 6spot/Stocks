import { type MouseEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Makes a table row act as one large click target while nested interactive
 * content keeps working: clicking text/links bubbles up and navigates, text
 * selection and clicks inside buttons/links do not.
 */
export function NavigableRow({
  to,
  children,
  className,
}: {
  to: string;
  children: ReactNode;
  className?: string;
}) {
  const navigate = useNavigate();

  function handleClick(event: MouseEvent<HTMLTableRowElement>) {
    if (event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement;
    if (target.closest("a, button, summary, input, select, textarea")) {
      return;
    }
    if (window.getSelection()?.toString()) {
      return;
    }
    navigate(to);
  }

  return (
    <tr
      className={cn(
        "press cursor-pointer",
        className,
      )}
      onClick={handleClick}
    >
      {children}
    </tr>
  );
}
