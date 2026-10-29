import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { TasksPage } from "@/features/tasks/tasks-page";

const { tasksMock, triggerTaskMock, notifyMock } = vi.hoisted(() => ({
  tasksMock: vi.fn(),
  triggerTaskMock: vi.fn(),
  notifyMock: vi.fn(),
}));

vi.mock("@/api/dashboard", () => ({
  dashboardApi: {
    tasks: tasksMock,
    triggerTask: triggerTaskMock,
  },
}));

vi.mock("@/state/ui-store", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/state/ui-store")>()),
  useNoticeStore: (selector: (state: unknown) => unknown) =>
    selector({ notify: notifyMock }),
}));

// Fixture mirrors the /api/tasks payload field-for-field: the configured
// task carries configuration.steps as [step_id, type] pairs; the historical
// definition has configuration: null, so the confirm dialog falls back to
// name + type.
const configuredTask = {
  task_id: "research_weekly",
  name: "每周研究",
  type: "research",
  trigger: { kind: "manual" },
  enabled: true,
  strategy: null,
  scope: null,
  updated_at: null,
  active_run: null,
  last_run: null,
  configured: true,
  configuration: {
    steps: [
      { step_id: "select", type: "select_evidence" },
      { step_id: "research", type: "research_agent" },
    ],
  },
};

const legacyTask = {
  task_id: "daily_collection",
  name: "日常采集",
  type: "collection",
  trigger: null,
  enabled: true,
  strategy: null,
  scope: null,
  updated_at: null,
  active_run: null,
  last_run: null,
  configured: true,
  configuration: null,
};

const tasksPayload = {
  items: [configuredTask, legacyTask],
  next_cursor: null,
  has_more: false,
  limit: 200,
  configuration_error: null,
};

function RunsProbe() {
  const location = useLocation();
  return <div>runs-probe:{location.pathname + location.search}</div>;
}

function renderPage(initialPath = "/") {
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Routes>
        <Route path="/" element={<TasksPage />} />
        {/* Clicking a task row must land on the run list with the task filter. */}
        <Route path="/runs" element={<RunsProbe />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("TasksPage", () => {
  beforeEach(() => {
    tasksMock.mockReset();
    triggerTaskMock.mockReset();
    notifyMock.mockReset();
    tasksMock.mockResolvedValue(tasksPayload);
  });

  it("splits the page into a definition zone and an execution zone", async () => {
    renderPage();

    expect(
      await screen.findByRole("heading", { name: "任务定义" }),
    ).toBeVisible();
    expect(screen.getByText("配置", { selector: "span" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "执行情况" })).toBeVisible();
    expect(screen.getByText("执行", { selector: "span" })).toBeVisible();

    // Definition cards show the task identity fields; the step count comes
    // from configuration.steps when the API returns it.
    const researchCard = screen
      .getAllByText("每周研究")
      .map((element) => element.closest("div.rounded-lg"))
      .find((element): element is HTMLElement => element !== null);
    expect(within(researchCard!).getByText("research")).toBeVisible();
    expect(within(researchCard!).getByText("手动")).toBeVisible();
    expect(within(researchCard!).getByText("2 个")).toBeVisible();
    const legacyCard = screen
      .getAllByText("日常采集")
      .map((element) => element.closest("div.rounded-lg"))
      .find((element): element is HTMLElement => element !== null);
    expect(
      within(legacyCard!).getAllByText("未记录", { exact: false }).length,
    ).toBeGreaterThan(0);
    expect(within(legacyCard!).getByText("未配置")).toBeVisible();
  });

  it("shows the task steps in the trigger confirmation before firing", async () => {
    const user = userEvent.setup();
    triggerTaskMock.mockResolvedValue({
      run_id: "r_new",
      created: true,
      status: "queued",
    });
    renderPage();

    await user.click(
      (await screen.findAllByRole("button", { name: "手动触发" }))[0],
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText(/将按顺序执行 2 个步骤/)).toBeVisible();
    expect(within(dialog).getByText("证据选择")).toBeVisible();
    expect(within(dialog).getByText("研究 Agent")).toBeVisible();
    expect(within(dialog).getByText("select")).toBeVisible();
    expect(within(dialog).getByText("research")).toBeVisible();

    await user.click(within(dialog).getByRole("button", { name: "确认触发" }));
    expect(triggerTaskMock).toHaveBeenCalledWith("research_weekly");
    await waitFor(() => {
      expect(notifyMock).toHaveBeenCalledWith(
        "任务已排队，Worker 将按占用规则执行。",
        "success",
      );
    });
    expect(notifyMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to name and type in the confirmation when steps are absent", async () => {
    const user = userEvent.setup();
    triggerTaskMock.mockResolvedValue({
      run_id: "r_new",
      created: true,
      status: "queued",
    });
    renderPage();

    const buttons = await screen.findAllByRole("button", {
      name: "手动触发",
    });
    // The legacy definition has configuration: null, so its row button is the
    // second one.
    await user.click(buttons[1]);
    const dialog = await screen.findByRole("dialog");
    expect(
      within(dialog).getByText(/配置接口未返回该任务的步骤明细/),
    ).toBeVisible();
    expect(within(dialog).getByText(/（collection）/)).toBeVisible();
    expect(within(dialog).queryByText(/将按顺序执行/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "确认触发" }));
    expect(triggerTaskMock).toHaveBeenCalledWith("daily_collection");
  });

  it("navigates to the filtered run list when an execution row is clicked", async () => {
    const user = userEvent.setup();
    renderPage();

    // Click a status-table cell (not a definition card and not the trigger
    // button) to prove the whole row navigates.
    const idCopies = await screen.findAllByText("daily_collection");
    const tableCell = idCopies.find((element) => element.closest("tr"));
    expect(tableCell).toBeDefined();
    await user.click(tableCell!);
    expect(
      await screen.findByText("runs-probe:/runs?task=daily_collection"),
    ).toBeVisible();
  });

  it("shows the empty state without a table when no task is configured", async () => {
    tasksMock.mockResolvedValue({ ...tasksPayload, items: [] });
    renderPage();

    expect(await screen.findByText("尚未配置任务")).toBeVisible();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });
});
