import { Link } from "react-router-dom";
import { Play, TimerReset } from "lucide-react";
import { useState } from "react";
import { ApiError } from "@/api/client";
import { dashboardApi } from "@/api/dashboard";
import type { TaskSummary } from "@/api/schemas";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/async-state";
import { PageHeader } from "@/components/page-header";
import { NavigableRow } from "@/components/navigable-row";
import { Section } from "@/components/section";
import { SpecTable } from "@/components/spec-table";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useResource } from "@/hooks/use-resource";
import { formatDateTime, formatValue } from "@/lib/format";
import { useNoticeStore } from "@/state/ui-store";
import { useContextBar } from "@/components/context-bar";

function triggerLabel(trigger: unknown): string {
  if (!trigger || typeof trigger !== "object") {
    return "未记录";
  }
  const kind = (trigger as { kind?: unknown }).kind;
  if (kind === "manual") {
    return "手动";
  }
  if (kind === "schedule") {
    const cron = (trigger as { cron?: unknown }).cron;
    const every = (trigger as { every?: unknown }).every;
    if (typeof cron === "string" && cron) {
      return `计划 · cron ${cron}`;
    }
    if (every !== null && every !== undefined) {
      return `计划 · 每 ${String(every)}`;
    }
    return "计划";
  }
  return "未记录";
}

const stepKindLabels: Record<string, string> = {
  collect_sources: "采集源",
  select_evidence: "证据选择",
  research_agent: "研究 Agent",
};

/**
 * Steps come from the task configuration payload; null means the API did not
 * return usable step detail and the confirm dialog falls back to name+type.
 */
function configuredSteps(
  task: TaskSummary,
): { step_id: string; type: string }[] | null {
  const configuration = task.configuration;
  if (!configuration || typeof configuration !== "object") {
    return null;
  }
  const steps = (configuration as { steps?: unknown }).steps;
  if (!Array.isArray(steps) || !steps.length) {
    return null;
  }
  const parsed: { step_id: string; type: string }[] = [];
  for (const step of steps) {
    if (!step || typeof step !== "object") {
      return null;
    }
    const stepId = (step as { step_id?: unknown }).step_id;
    const type = (step as { type?: unknown }).type;
    if (typeof stepId !== "string" || typeof type !== "string") {
      return null;
    }
    parsed.push({ step_id: stepId, type });
  }
  return parsed;
}

function TriggerConfirmDialog({
  task,
  pending,
  onOpenChange,
  onConfirm,
}: {
  task: TaskSummary;
  pending: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}) {
  const steps = configuredSteps(task);
  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>手动触发「{task.name}」</DialogTitle>
          <DialogDescription>
            将创建一个新的 Run，由 Worker 按占用规则执行；已有活跃 Run
            时服务端会复用而不重复发起。
          </DialogDescription>
        </DialogHeader>
        {steps ? (
          <div>
            <p className="text-sm font-medium">
              将按顺序执行 {steps.length} 个步骤：
            </p>
            <ol className="mt-2 space-y-1.5">
              {steps.map((step, index) => (
                <li
                  key={step.step_id}
                  className="flex flex-wrap items-baseline gap-x-2 text-sm"
                >
                  <span className="text-xs text-muted-foreground">
                    {index + 1}.
                  </span>
                  <span className="font-medium">
                    {stepKindLabels[step.type] ?? step.type}
                  </span>
                  <span className="font-code text-xs text-muted-foreground">
                    {step.step_id}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            配置接口未返回该任务的步骤明细，触发后将执行「{task.name}」 （
            {task.type}）定义的全部步骤。
          </p>
        )}
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            取消
          </Button>
          <Button type="button" onClick={onConfirm} disabled={pending}>
            {pending ? "触发中…" : "确认触发"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Definition card: the task's configuration identity. Execution state lives
 * in the status table below; fields the API does not send read as 未配置.
 */
function TaskDefinitionCard({ task }: { task: TaskSummary }) {
  const steps = configuredSteps(task);
  return (
    <div className="rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-sm font-semibold text-foreground">{task.name}</h3>
        <span className="font-code text-xs text-muted-foreground">
          {task.task_id}
        </span>
      </div>
      <div className="mt-3">
        <SpecTable
          items={[
            { label: "类型", value: task.type },
            { label: "触发方式", value: triggerLabel(task.trigger) },
            { label: "启用", value: task.enabled ? "是" : "否" },
            {
              label: "步骤数",
              value: steps ? `${steps.length} 个` : "未配置",
            },
            { label: "策略", value: task.strategy ?? "未设置" },
            {
              label: "配置状态",
              value: task.configured ? "已配置" : "仅历史定义",
            },
          ]}
        />
      </div>
      <details className="mt-3 text-xs text-muted-foreground">
        <summary className="min-h-11 cursor-pointer py-3 font-medium text-foreground sm:min-h-0 sm:py-0">
          研究范围
        </summary>
        <pre className="mt-2 max-h-40 overflow-auto rounded-lg bg-muted p-2 whitespace-pre-wrap">
          {formatValue(task.scope)}
        </pre>
        <p className="mt-1 flex items-center gap-1">
          <TimerReset aria-hidden="true" className="size-3.5" />
          {task.updated_at
            ? `配置更新于 ${formatDateTime(task.updated_at)}`
            : "没有持久更新时间"}
        </p>
      </details>
    </div>
  );
}

export function TasksPage() {
  useContextBar([{ label: "任务配置", to: "/tasks" }], "配置");
  const tasks = useResource((signal) => dashboardApi.tasks(signal), []);
  const notify = useNoticeStore((state) => state.notify);
  const [confirming, setConfirming] = useState<TaskSummary | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  async function trigger(taskId: string) {
    setPending(taskId);
    try {
      const run = await dashboardApi.triggerTask(taskId);
      if (run.created === false) {
        notify(
          `任务已有${run.status === "running" ? "运行中" : "排队中"}的 Run，未重复触发。`,
          "info",
        );
      } else {
        notify("任务已排队，Worker 将按占用规则执行。", "success");
      }
      tasks.refresh();
    } catch (error) {
      notify(
        error instanceof ApiError ? error.message : "任务触发失败。",
        "error",
      );
    } finally {
      setPending(null);
      setConfirming(null);
    }
  }

  const items = tasks.data?.items ?? [];

  return (
    <div className="space-y-6">
      <PageHeader title="任务" />

      {tasks.data?.configuration_error?.message ? (
        <ErrorPanel
          title="任务配置存在错误"
          message={tasks.data.configuration_error.message}
        />
      ) : null}

      {tasks.loading ? (
        <LoadingPanel label="正在读取任务" />
      ) : tasks.error ? (
        <ErrorPanel message={tasks.error.message} onRetry={tasks.refresh} />
      ) : !items.length ? (
        <EmptyPanel
          title="尚未配置任务"
          description="在 config/tasks.yaml 中添加任务后，这里会显示定义和最近运行。"
        />
      ) : (
        <div className="space-y-8">
          <Section
            title="任务定义"
            badge={<Badge variant="outline">配置</Badge>}
            description="每个任务的研究身份与触发口径；执行历史见下方执行情况。"
          >
            <div className="grid gap-4 xl:grid-cols-2">
              {items.map((task) => (
                <TaskDefinitionCard key={task.task_id} task={task} />
              ))}
            </div>
          </Section>
          <Section
            title="执行情况"
            badge={<Badge variant="outline">执行</Badge>}
            description="每个任务的最近运行与手动触发；点击行进入该任务的运行列表。"
          >
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>任务</TableHead>
                  <TableHead>最近 Run</TableHead>
                  <TableHead className="hidden text-right sm:table-cell">
                    操作
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((task) => {
                  const active = task.active_run;
                  return (
                    <NavigableRow
                      key={task.task_id}
                      to={`/runs?task=${encodeURIComponent(task.task_id)}`}
                    >
                      <TableCell className="max-w-56">
                        <p className="truncate font-medium">{task.name}</p>
                        <p className="font-code text-xs text-muted-foreground">
                          {task.task_id}
                        </p>
                      </TableCell>
                      <TableCell className="text-xs">
                        {active ? (
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <StatusBadge status={active.status} />
                              <span className="text-warning-text">
                                活跃 Run
                              </span>
                            </div>
                            <p className="font-code text-muted-foreground">
                              {active.run_id}
                            </p>
                            <p className="text-muted-foreground">
                              创建于 {formatDateTime(active.created_at)}
                              。服务端会复用此 Run，不会重复发起。
                            </p>
                            <Link
                              to={`/runs?run=${active.run_id}`}
                              className="font-medium text-primary underline-offset-4 hover:underline"
                            >
                              查看运行
                            </Link>
                          </div>
                        ) : task.last_run ? (
                          <div className="space-y-1">
                            <StatusBadge status={task.last_run.status} />
                            <p className="text-muted-foreground">
                              {formatDateTime(task.last_run.created_at)} ·{" "}
                              {task.last_run.step_count ?? 0} 个步骤
                            </p>
                            <Link
                              to={`/runs?run=${task.last_run.run_id}`}
                              className="font-medium text-primary underline-offset-4 hover:underline"
                            >
                              查看详情
                            </Link>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">
                            从未运行
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="hidden text-right sm:table-cell">
                        <Button
                          type="button"
                          size="sm"
                          disabled={
                            pending === task.task_id ||
                            Boolean(active) ||
                            !task.enabled ||
                            !task.configured
                          }
                          onClick={() => setConfirming(task)}
                        >
                          <Play aria-hidden="true" />
                          {active
                            ? "已有活跃 Run"
                            : pending === task.task_id
                              ? "触发中…"
                              : "手动触发"}
                        </Button>
                      </TableCell>
                    </NavigableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Section>
        </div>
      )}

      {confirming ? (
        <TriggerConfirmDialog
          task={confirming}
          pending={pending === confirming.task_id}
          onOpenChange={(open) => {
            if (!open) {
              setConfirming(null);
            }
          }}
          onConfirm={() => void trigger(confirming.task_id)}
        />
      ) : null}
    </div>
  );
}
