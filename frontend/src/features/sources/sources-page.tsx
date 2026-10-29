import { dashboardApi } from "@/api/dashboard";
import type { SafeError, SourceSummary, SourcesResponse } from "@/api/schemas";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/async-state";
import { PageHeader } from "@/components/page-header";
import { NavigableRow } from "@/components/navigable-row";
import { Section } from "@/components/section";
import { SpecTable } from "@/components/spec-table";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useResource } from "@/hooks/use-resource";
import { formatDateTime } from "@/lib/format";
import { statusLabel, statusTone, trustTierLabel } from "@/lib/labels";
import { useContextBar } from "@/components/context-bar";

function safeErrorText(error: SafeError): string | null {
  if (!error) {
    return null;
  }
  if (error.message) {
    return error.code ? `[${error.code}] ${error.message}` : error.message;
  }
  return error.code ?? null;
}

function rowErrorText(source: SourceSummary): string | null {
  const messages = [
    safeErrorText(source.collection.error),
    safeErrorText(source.collection.last_attempt_error),
  ].filter((value): value is string => Boolean(value));
  return [...new Set(messages)].join("；") || null;
}

function freshnessTitle(
  freshness: SourceSummary["freshness"],
): string | undefined {
  const parts = [
    freshness.latest_disclosure_at
      ? `最新披露 ${formatDateTime(freshness.latest_disclosure_at)}`
      : null,
    freshness.latest_collected_at
      ? `最近采集 ${formatDateTime(freshness.latest_collected_at)}`
      : null,
  ].filter((value): value is string => Boolean(value));
  return parts.length ? parts.join("；") : undefined;
}

function LifecycleBadges({ source }: { source: SourceSummary }) {
  return (
    <span className="flex flex-wrap gap-1">
      {source.enabled === false ? (
        <Badge variant="secondary">已禁用</Badge>
      ) : source.enabled === true ? (
        <Badge variant="outline">已启用</Badge>
      ) : (
        <Badge variant="outline" title="接口未返回启用状态">
          启用状态未知
        </Badge>
      )}
      {!source.configured ? <Badge variant="destructive">未配置</Badge> : null}
      {!source.persisted ? <Badge variant="outline">无历史数据</Badge> : null}
    </span>
  );
}

/**
 * Compact definition card: the source's configuration identity as a
 * field/value spec. API-side fields the backend does not send (feed/api
 * address, mapper) read as 未配置 rather than being invented.
 */
function SourceDefinitionCard({ source }: { source: SourceSummary }) {
  return (
    <div className="rounded-lg border border-border p-4">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-sm font-semibold text-foreground">{source.name}</h3>
        <span
          className="font-code text-xs text-muted-foreground"
          title={source.source_id}
        >
          {source.source_id}
        </span>
      </div>
      <div className="mt-3">
        <SpecTable
          items={[
            { label: "Connector", value: source.connector ?? "未记录" },
            { label: "发布者", value: source.publisher ?? "未记录" },
            { label: "信任级别", value: trustTierLabel(source.trust_tier) },
            { label: "采集地址", value: "未配置" },
            {
              label: "采集节奏",
              value: source.freshness.expected_freshness ?? "未配置",
            },
            {
              label: "启用状态",
              value:
                source.enabled === false
                  ? "已禁用"
                  : source.enabled === true
                    ? "已启用"
                    : "启用状态未知",
            },
            { label: "映射规则", value: "未配置" },
          ]}
        />
      </div>
    </div>
  );
}

function SourcesTable({ data }: { data: SourcesResponse }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>来源</TableHead>
          <TableHead>Connector</TableHead>
          <TableHead>发布者</TableHead>
          <TableHead>信任级别</TableHead>
          <TableHead>状态</TableHead>
          <TableHead>采集状态</TableHead>
          <TableHead>新鲜度</TableHead>
          <TableHead>最近尝试</TableHead>
          <TableHead>积压</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.items.map((source) => {
          const errorText = rowErrorText(source);
          const backlog = source.collection.processing_backlog;
          return (
            <NavigableRow
              key={source.source_id}
              to={`/intelligence?source=${encodeURIComponent(source.source_id)}`}
            >
              <TableCell className="max-w-56">
                <p className="truncate font-medium" title={source.name}>
                  {source.name}
                </p>
                <p
                  className="truncate font-code text-xs text-muted-foreground"
                  title={source.source_id}
                >
                  {source.source_id}
                </p>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {source.connector ?? "未记录"}
              </TableCell>
              <TableCell className="max-w-48 text-xs text-muted-foreground">
                <span
                  className="block truncate"
                  title={source.publisher ?? undefined}
                >
                  {source.publisher ?? "未记录"}
                </span>
              </TableCell>
              <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                {trustTierLabel(source.trust_tier)}
              </TableCell>
              <TableCell>
                <LifecycleBadges source={source} />
              </TableCell>
              <TableCell>
                <StatusBadge status={source.collection.status} />
                {errorText ? (
                  <p
                    className="mt-1 line-clamp-2 max-w-72 text-xs text-destructive"
                    title={errorText}
                  >
                    {errorText}
                  </p>
                ) : null}
              </TableCell>
              <TableCell>
                <Badge
                  variant={statusTone(source.freshness.status)}
                  title={freshnessTitle(source.freshness)}
                >
                  {statusLabel(source.freshness.status)}
                </Badge>
              </TableCell>
              <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                {formatDateTime(source.collection.latest_attempt_at)}
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {backlog && (backlog.pending > 0 || backlog.failed > 0)
                  ? `待处理 ${backlog.pending} · 失败 ${backlog.failed}`
                  : "无积压"}
              </TableCell>
            </NavigableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function SourcesView({ data }: { data: SourcesResponse }) {
  const configMessage =
    data.configuration_error?.message ?? data.configuration_error?.code ?? null;

  return (
    <>
      {configMessage ? (
        <ErrorPanel title="sources.yaml 配置未能读取" message={configMessage} />
      ) : null}
      {data.items.length ? (
        <div className="space-y-8">
          <Section
            title="配置定义"
            badge={<Badge variant="outline">配置</Badge>}
            description="每个来源的采集身份与配置口径；地址与映射规则在 sources.yaml 中维护，接口未下发时显示未配置。"
          >
            <div className="grid gap-4 xl:grid-cols-2">
              {data.items.map((source) => (
                <SourceDefinitionCard key={source.source_id} source={source} />
              ))}
            </div>
          </Section>
          <Section
            title="采集状态"
            badge={<Badge variant="outline">执行</Badge>}
            description="最近一轮采集的结果、新鲜度与积压；点击任意行进入该来源的情报检索。"
          >
            <div className="space-y-3">
              <SourcesTable data={data} />
              {data.has_more ? (
                <p className="text-xs text-muted-foreground">
                  来源超过单页 {data.limit} 个的限制，当前仅显示前{" "}
                  {data.items.length} 个。
                </p>
              ) : null}
            </div>
          </Section>
        </div>
      ) : (
        <EmptyPanel
          title="尚未接入任何采集源"
          description="在 config/sources.yaml 中配置来源并完成采集后，这里会显示全部来源的状态。"
        />
      )}
    </>
  );
}

export function SourcesPage() {
  useContextBar([{ label: "采集源配置", to: "/sources" }], "配置");
  const sources = useResource((signal) => dashboardApi.sources(signal), []);

  return (
    <div className="space-y-6">
      <PageHeader title="采集源" />
      {sources.loading ? (
        <LoadingPanel label="正在读取采集源" />
      ) : sources.error || !sources.data ? (
        <ErrorPanel
          message={sources.error?.message ?? "无法读取采集源"}
          onRetry={sources.refresh}
        />
      ) : (
        <SourcesView data={sources.data} />
      )}
    </div>
  );
}
