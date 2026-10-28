import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RunDetailView } from "@/features/runs/run-detail-view";

const { runMock, retryRunMock } = vi.hoisted(() => ({
  runMock: vi.fn(),
  retryRunMock: vi.fn(),
}));

vi.mock("@/api/dashboard", () => ({
  dashboardApi: {
    run: runMock,
    retryRun: retryRunMock,
    continueRun: vi.fn(),
    endRun: vi.fn(),
  },
}));

// Fixture mirrors the /api/runs/{id} payload field-for-field.
const runPayload = {
  run_id: "run_123",
  task_id: "research_weekly",
  status: "succeeded",
  triggered_by: "manual",
  retry_of_run_id: null,
  objective: null,
  strategy: null,
  scope: null,
  config_hash: null,
  model_snapshot: null,
  output: null,
  error: null,
  created_at: "2026-10-29T01:00:00Z",
  started_at: "2026-10-29T01:00:05Z",
  finished_at: "2026-10-29T01:05:00Z",
  configuration: null,
  steps: [
    {
      step_id: "select",
      position: 1,
      type: "select_evidence",
      status: "succeeded",
      output: null,
      evidence_refs: null,
      usage: null,
      error: null,
      created_at: "2026-10-29T01:00:06Z",
    },
  ],
  model_calls: [],
  usage: {
    call_count: 1,
    succeeded_calls: 1,
    failed_calls: 0,
    fallback_calls: 0,
    prompt_tokens: 100,
    completion_tokens: 20,
    total_tokens: 120,
    duration_ms: 1500,
    cost_usd: 0.01,
    cost_known_calls: 1,
    cost_unknown_calls: 0,
  },
  retry_of: null,
  evidence_package: null,
  report: null,
  actions: { can_retry: true, can_continue: false, can_end: false },
  failed_steps: [],
};

function LocationProbe() {
  const location = useLocation();
  return <div>runs-probe:{location.pathname + location.search}</div>;
}

function renderPage(initialPath = "/runs?run=run_123") {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route
          path="/runs"
          element={
            <div>
              <RunDetailView runId="run_123" />
              <LocationProbe />
            </div>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("RunDetailView", () => {
  beforeEach(() => {
    runMock.mockReset();
    runMock.mockResolvedValue(runPayload);
  });

  it("returns to the run list while keeping list filters", async () => {
    const user = userEvent.setup();
    renderPage("/runs?task=research_weekly&run=run_123");

    await user.click(await screen.findByText("返回运行列表"));
    expect(
      await screen.findByText("runs-probe:/runs?task=research_weekly"),
    ).toBeVisible();
  });

  it("marks the execution-nature sections with 执行 badges", async () => {
    renderPage();

    const badges = await screen.findAllByText("执行", { selector: "span" });
    expect(badges.length).toBe(3);

    // 步骤 and 模型调用 are plain headings whose accessible name absorbs the
    // badge; 模型用量 renders via Section with the badge outside the heading.
    const stepsHeading = screen.getByRole("heading", { name: /步骤/ });
    expect(within(stepsHeading).getByText("执行")).toBeVisible();
    const callsHeading = screen.getByRole("heading", { name: /模型调用/ });
    expect(within(callsHeading).getByText("执行")).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "模型用量" }).parentElement,
    ).toHaveTextContent("执行");
  });
});
