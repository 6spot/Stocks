import type { ReactNode } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * Two-column "field / value" reference table for configuration-style
 * definitions (sources, tasks). Values may be any renderable node; long text
 * wraps instead of forcing the page wide.
 */
export function SpecTable({
  items,
}: {
  items: { label: string; value: ReactNode }[];
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-40">字段</TableHead>
          <TableHead>值</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.label}>
            <TableCell className="align-top text-xs font-medium whitespace-nowrap text-muted-foreground">
              {item.label}
            </TableCell>
            <TableCell className="text-sm">{item.value}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
