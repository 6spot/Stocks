import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SpecTable } from "@/components/spec-table";

describe("SpecTable", () => {
  it("renders one label/value row per item in a two-column table", () => {
    render(
      <SpecTable
        items={[
          { label: "Connector", value: "rss" },
          { label: "采集节奏", value: "每 15 分钟" },
        ]}
      />,
    );

    expect(screen.getByRole("table")).toBeVisible();
    expect(screen.getByRole("columnheader", { name: "字段" })).toBeVisible();
    expect(screen.getByRole("columnheader", { name: "值" })).toBeVisible();

    const row = screen.getByText("Connector").closest("tr");
    expect(row).toHaveTextContent("rss");
    expect(screen.getByText("采集节奏")).toBeVisible();
    expect(screen.getByText("每 15 分钟")).toBeVisible();
  });

  it("accepts ReactNode values", () => {
    render(
      <SpecTable
        items={[
          {
            label: "状态",
            value: <span data-testid="custom-value">已启用</span>,
          },
        ]}
      />,
    );

    expect(screen.getByTestId("custom-value")).toBeVisible();
  });
});
