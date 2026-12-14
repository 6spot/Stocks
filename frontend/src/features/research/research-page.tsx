import {
  AlertTriangle,
  FileText,
  GitCompareArrows,
} from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";
import { dashboardApi } from "@/api/dashboard";
import { renderMarkdown } from "@/lib/markdown";
import {
  evidenceCoverageSchema,
  type OriginGroup,
  type ReportDetail,
  type ReportEvidence,
  type ReportListItem,
} from "@/api/schemas";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/async-state";
import { FactTable } from "@/components/fact-list";
import {
  MetricComparisonsSection,
  SourceIndependenceSection,
} from "@/components/source-independence";
import { OriginalLinks } from "@/components/original-links";
import { PageHeader } from "@/components/page-header";
import { ReportComparisonView } from "@/components/report-comparison";
import { Section } from "@/components/section";
import { StatusBadge } from "@/components/status-badge";
import { UsageSummarySection } from "@/components/usage-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { gapLabel, statusLabel } from "@/lib/labels";
import { EvidencePanel } from "./evidence-panel";
import { ResearchArticle } from "./research-article";
import { useContextBar } from "@/components/context-bar";
import { ReportToc, type TocItem } from "./report-toc";
import { referenceKey, uniqueEvidenceReferences } from "./research-evidence";

function formatResearchScope(scope: unknown): string {
  if (typeof scope === "string") return scope;
  if (!scope || typeof scope !== "object" || Array.isArray(scope)) return "";
  const labels: Record<string, string> = {
    market: "市场",
    regions: "地区",
    symbols: "股票",
    companies: "公司",
    company_names: "公司",
    subject_names: "研究对象",
    sectors: "行业",
    industries: "行业",
    topics: "主题",
  };
  return Object.entries(scope).flatMap(([key, value]) => {
    if (!labels[key]) return [];
    const values = Array.isArray(value) ? value : [value];
    const text = values.filter((item): item is string => typeof item === "string").join("、");
    return text ? [`${labels[key]}：${text}`] : [];
  }).join(" · ");
}

function reportPath(reportId: string): string {
  return `/research/${encodeURIComponent(reportId)}`;
}

export function ResearchPage() {
  useContextBar([{ label: "研究报告", to: "/research" }], "结论");
  const navigate = useNavigate();
  const reports = useResource(
    (signal) => dashboardApi.reports(100, signal),
    [],
  );

  return (
    <div className="space-y-6">
      <PageHeader title="研究报告" />

      {reports.loading ? (
        <LoadingPanel label="正在读取报告列表" />
      ) : reports.error ? (
        <ErrorPanel
          message={reports.error.message}
          onRetry={reports.refresh}
        />
      ) : !reports.data?.items.length ? (
        <EmptyPanel
          title="尚无成功报告"
          description="失败 Run 不会替换最后成功保存的报告。"
        />
      ) : (
        <Table aria-label="报告列表">
          <TableHeader>
            <TableRow>
              <TableHead>报告标题</TableHead>
              <TableHead>任务</TableHead>
              <TableHead>状态</TableHead>
              <TableHead className="text-right">生成时间</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reports.data.items.map((report) => (
              <TableRow
                key={report.report_id}
                className="cursor-pointer hover:bg-muted/60"
                onClick={() => navigate(reportPath(report.report_id))}
              >
                <TableCell className="max-w-72">
                  <button
                    type="button"
                    aria-label={`打开报告 ${report.title}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      navigate(reportPath(report.report_id));
                    }}
                    className="press flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-sm text-left focus-visible:border-ring focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    <FileText
                      aria-hidden="true"
                      className="size-4 shrink-0 text-muted-foreground"
                    />
                    <span className="min-w-0 flex-1 truncate text-sm font-medium">
                      {report.title}
                    </span>
                  </button>
                </TableCell>
                <TableCell className="font-code text-xs text-muted-foreground">
                  {report.task_id}
                </TableCell>
                <TableCell>
                  <StatusBadge status={report.run_status} />
                </TableCell>
                <TableCell className="whitespace-nowrap text-right text-xs text-muted-foreground">
                  {formatDateTime(report.created_at)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  );
}

export function ResearchDetailPage() {
  const { reportId = "" } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const reports = useResource(
    (signal) => dashboardApi.reports(100, signal),
    [],
  );
  // 对照对象只能来自成功保存的报告，失败 Run 不进入对照下拉。
  const succeededReports =
    reports.data?.items.filter((item) => item.run_status === "succeeded") ??
    [];
  useContextBar(
    [
      { label: "研究报告", to: "/research" },
      // Position name, not the article title: the trail stays short at any
      // viewport width; the full title lives in the page header below.
      { label: "报告详情" },
    ],
    "结论",
  );

  function selectReport(nextReportId: string) {
    navigate(reportPath(nextReportId));
  }

  function enterCompare(otherReportId: string) {
    navigate(
      `${reportPath(reportId)}?compare=${encodeURIComponent(otherReportId)}`,
      { replace: true },
    );
  }

  function exitCompare() {
    navigate(reportPath(reportId), { replace: true });
  }

  if (!reportId) {
    return (
      <ErrorPanel
        title="报告地址无效"
        message="地址缺少 report_id；请从研究报告列表选择一份报告。"
      />
    );
  }

  return (
    <div className="space-y-5">
      <ReportReader
        key={reportId}
        reportId={reportId}
        compareReportId={params.get("compare") ?? undefined}
        reports={succeededReports}
        onSelectReport={selectReport}
        onEnterCompare={enterCompare}
        onExitCompare={exitCompare}
      />
    </div>
  );
}

function ReportReader({
  reportId,
  compareReportId,
  reports = [],
  onSelectReport,
  onEnterCompare,
  onExitCompare,
}: {
  reportId: string;
  compareReportId?: string;
  reports?: ReportListItem[];
  onSelectReport?: (reportId: string) => void;
  onEnterCompare?: (otherReportId: string) => void;
  onExitCompare?: () => void;
}) {
  const report = useResource(
    (signal) => dashboardApi.report(reportId, signal),
    [reportId],
  );

  if (report.loading) {
    return <LoadingPanel label="正在读取报告" />;
  }
  if (report.error) {
    return <ErrorPanel message={report.error.message} onRetry={report.refresh} />;
  }
  if (!report.data) {
    return <EmptyPanel title="没有报告内容" />;
  }

  const data = report.data;
  if (compareReportId && compareReportId !== reportId) {
    return (
      <ReportComparisonView
        reportId={reportId}
        otherReportId={compareReportId}
        reports={reports}
        onSelectReport={onSelectReport}
        onChangeOther={(otherId) => onEnterCompare?.(otherId)}
        onExit={onExitCompare}
      />
    );
  }
  return (
    <ReportBody
      data={data}
      reports={reports}
      onEnterCompare={onEnterCompare}
    />
  );
}

function ReportBody({
  data,
  reports,
  onEnterCompare,
}: {
  data: ReportDetail;
  reports: ReportListItem[];
  onEnterCompare?: (otherReportId: string) => void;
}) {
  const [activeEvidence, setActiveEvidence] = useState<ReportEvidence | null>(
    null,
  );
  const [panelOpen, setPanelOpen] = useState(false);
  const evidence = uniqueEvidenceReferences(data.evidence);
  const scope = formatResearchScope(data.evidence_package.scope);
  const cited = new Set(data.cited_chunk_ids);
  const openEvidence = useCallback(
    (ref: { document_id: string; chunk_id: string } | null) => {
      if (!ref) {
        setActiveEvidence(null);
        setPanelOpen(true);
        return;
      }
      setActiveEvidence(
        evidence.find(
          (item) =>
            item.document_id === ref.document_id &&
            item.chunk_id === ref.chunk_id,
        ) ?? null,
      );
      setPanelOpen(true);
    },
    [evidence],
  );
  const coverage = evidenceCoverageSchema.safeParse(
    data.evidence_package.coverage,
  );
  const originGroups = coverage.success
    ? coverage.data.origin_groups ?? []
    : [];
  const evidenceGroupCount = coverage.success
    ? coverage.data.evidence_group_count ?? null
    : null;
  const comparisons =
    data.evidence_package.final_metric_comparisons ??
    data.evidence_package.metric_comparisons ??
    [];
  const originById = new Map(
    originGroups.map((group) => [group.origin_id, group]),
  );
  const otherReports = reports.filter(
    (report) => report.report_id !== data.report.report_id,
  );
  const preferredCompareId =
    otherReports.find((report) => report.task_id === data.report.task_id)
      ?.report_id ?? otherReports[0]?.report_id;
  // 截断与资料缺口合并成一句内联提醒，避免在正文前堆叠大块警告。
  const warnings: string[] = [];
  if (
    !data.analysis.evidence_refs.length &&
    !data.analysis.findings.some((finding) => finding.evidence_refs.length)
  ) {
    warnings.push("本次研究没有可引用证据，不能据此确认研究结论");
  }
  if (data.evidence_package.retrieval_truncated) {
    warnings.push("证据检索已截断，报告未读取所有候选资料");
  }
  if (data.coverage_gaps.length) {
    warnings.push(
      `资料缺口：${data.coverage_gaps.map(gapLabel).join("、")}，不代表资料在现实中不存在`,
    );
  }
  // Outline ids must stay in sync with the headings rendered below.
  const tocItems: TocItem[] = useMemo(() => {
    const items: TocItem[] = [
      { id: "report-summary", label: "摘要" },
      ...data.analysis.sections.map((section, index) => ({
        id: `report-section-${index}`,
        label: section.heading,
      })),
    ];
    if (data.analysis.open_questions.length) {
      items.push({ id: "report-open-questions", label: "待解问题" });
    }
    items.push(
      { id: "report-references", label: "参考来源" },
      { id: "report-appendix", label: "附录" },
      { id: "report-evidence", label: "证据包" },
      { id: "report-usage", label: "研究用量" },
    );
    return items;
  }, [data.analysis]);

  return (
    <article className="relative mx-auto max-w-5xl">
      <header>
        {/* 结论 lives in the sticky context bar; the title line keeps only
            run status so a long title wraps freely. Metadata (generation
            time, originals, citations, as_of) gets its own quiet row below
            instead of crowding the title baseline. */}
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="text-xl font-semibold leading-tight tracking-tight">
            {data.report.title}
          </h1>
          {data.run && typeof data.run === "object" && "status" in data.run ? (
            <StatusBadge status={String(data.run.status)} />
          ) : null}
        </div>
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
          <div className="flex gap-1.5">
            <dt>生成于</dt>
            <dd className="tabular-nums">{formatDateTime(data.report.created_at)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>研究参考时间</dt>
            <dd className="tabular-nums">{formatDateTime(data.evidence_package.as_of)}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>独立原件</dt>
            <dd className="tabular-nums">{originGroups.length ? originGroups.length : "未知"}</dd>
          </div>
          <div className="flex gap-1.5">
            <dt>引用</dt>
            <dd className="tabular-nums">{evidence.length} 条</dd>
          </div>
          {scope ? <div className="flex gap-1.5"><dt>主题范围</dt><dd>{scope}</dd></div> : null}
        </dl>
        {warnings.length ? (
          <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
            <AlertTriangle
              aria-hidden="true"
              className="mt-0.5 size-3.5 shrink-0"
            />
            <span>{warnings.join("；")}。</span>
          </p>
        ) : null}
      </header>

      <div className="mt-10 lg:flex lg:gap-10">
        {/* Long-form column; the outline is the only thing allowed beside it. */}
        <div className="min-w-0 max-w-3xl flex-1 space-y-10">
          {/* Summary leads the article beside the outline; the outline's first
              entry (摘要) anchors to this section, not to the title block. */}
          {data.analysis.summary ? (
            <section id="report-summary" aria-label="摘要" className="scroll-mt-20">
              <div
                className="report-prose max-w-none"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(data.analysis.summary) }}
              />
            </section>
          ) : null}

          <ResearchArticle
            analysis={data.analysis}
            evidence={evidence}
            idPrefix="report"
            onSelectReference={openEvidence}
          />

          <section
            id="report-references"
            aria-label="参考来源"
            className="scroll-mt-20 border-t border-border pt-6"
          >
            <h2 className="text-lg font-semibold tracking-tight">参考来源</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              正文引用的全部片段按引用顺序编号；同一片段在不同章节重复引用同一编号。
            </p>
            {evidence.length ? (
              <ol className="mt-4 divide-y divide-border">
                {evidence.map((item, index) => (
                  <li key={referenceKey(item)} className="py-3 first:pt-0 last:pb-0">
                    <ReferenceRow
                      evidence={item}
                      number={index + 1}
                      onOpen={() => openEvidence(item)}
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">
                本次分析没有保存任何引用片段，不能据此确认资料不存在。
              </p>
            )}
          </section>

          <section
            id="report-appendix"
            aria-label="附录"
            className="scroll-mt-20 space-y-10 border-t border-border pt-6"
          >
            <h2 className="text-lg font-semibold tracking-tight">附录</h2>
            <SourceIndependenceSection
              groups={originGroups}
              evidenceGroupCount={evidenceGroupCount}
              referenceCount={evidence.length}
            />
            <MetricComparisonsSection comparisons={comparisons} />
            <Section title="覆盖限制">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div><dt className="text-xs text-muted-foreground">研究目标</dt><dd>{data.evidence_package.objective}</dd></div>
                <div><dt className="text-xs text-muted-foreground">研究参考时间</dt><dd>{formatDateTime(data.evidence_package.as_of)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">发现候选</dt><dd>{data.evidence_package.candidates_discovered ?? "未知"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">已筛选候选</dt><dd>{data.evidence_package.candidates_screened ?? "未知"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">入选资料</dt><dd>{data.evidence_package.selected_count}</dd></div>
                <div><dt className="text-xs text-muted-foreground">未检查候选</dt><dd>{data.evidence_package.unexamined_count ?? "未知"}</dd></div>
                <div><dt className="text-xs text-muted-foreground">候选检索</dt><dd>{data.evidence_package.retrieval_truncated ? "已截断" : "未截断"}</dd></div>
              </dl>
              {data.coverage_gaps.length ? (
                <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                  {data.coverage_gaps.map((gap) => <li key={gap}>{gapLabel(gap)}</li>)}
                </ul>
              ) : <p className="mt-4 text-sm text-muted-foreground">未记录覆盖缺口，不代表资料已穷尽或结论已核实。</p>}
              <details className="mt-4 text-xs text-muted-foreground">
                <summary className="min-h-11 cursor-pointer py-3 sm:min-h-0 sm:py-0">查看范围与选择配置</summary>
                <pre className="mt-2 whitespace-pre-wrap break-all font-code">{formatValue({
                  scope: data.evidence_package.scope,
                  selection_policy_version: data.evidence_package.selection_policy_version,
                  selection_budget: data.evidence_package.selection_budget,
                  coverage: data.evidence_package.coverage,
                })}</pre>
              </details>
            </Section>
          </section>

          <section
            id="report-evidence"
            aria-label="证据包"
            className="scroll-mt-20 border-t border-border pt-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold tracking-tight">证据包</h2>
              <Badge variant="outline">{evidence.length} 个引用</Badge>
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              先显示报告保存时实际引用的片段或 Fact，再提供 Document 原件入口。
            </p>
            {evidence.length ? (
              <ol className="mt-4 divide-y divide-border">
                {evidence.map((item, index) => (
                  <li key={referenceKey(item)} className="py-4 first:pt-0 last:pb-0">
                    <EvidenceRow
                      evidence={item}
                      cited={cited.has(item.chunk_id)}
                      originGroup={
                        item.origin_id
                          ? originById.get(item.origin_id)
                          : undefined
                      }
                      index={index}
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyPanel
                title="证据包没有可读取引用"
                description="报告仍可阅读，但无法追溯本次结论使用的片段；请结合资料缺口判断。"
              />
            )}
          </section>

          <div id="report-usage" className="scroll-mt-20">
            <UsageSummarySection
              usage={data.usage}
              title="研究用量"
              description="来自本 Run 已保存的模型调用；未提供费用的调用保持未知，不按 0 计算。"
              footer={
                <Link
                  to={`/runs?run=${data.report.run_id}`}
                  className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  查看 Run 步骤与模型调用
                </Link>
              }
            />
          </div>

          {preferredCompareId && onEnterCompare ? (
            <div className="border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onEnterCompare(preferredCompareId)}
              >
                <GitCompareArrows aria-hidden="true" />
                对照其他报告
              </Button>
              <p className="mt-2 text-xs text-muted-foreground">
                与另一份成功报告做前后对照。
              </p>
            </div>
          ) : null}
        </div>

        {/* Document outline: lg+ only, hidden by CSS below the breakpoint.
            The aside keeps the flex row's default stretch: a sticky child only
            travels within its parent's box, so a shrink-wrapped aside (any
            align-self override) would let the outline scroll away at once. */}
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav
            aria-label="报告目录"
            className="sticky top-14 max-h-[calc(100dvh-4.5rem)] overflow-y-auto"
          >
            <ReportToc items={tocItems} />
          </nav>
        </aside>
      </div>

      <EvidencePanel
        open={panelOpen}
        evidence={activeEvidence}
        onClose={() => setPanelOpen(false)}
      >
        {(panelEvidence) => (
          <EvidenceRow
            evidence={panelEvidence}
            cited={cited.has(panelEvidence.chunk_id)}
            originGroup={
              panelEvidence.origin_id
                ? originById.get(panelEvidence.origin_id)
                : undefined
            }
            index={evidence.findIndex(
              (item) => referenceKey(item) === referenceKey(panelEvidence),
            )}
          />
        )}
      </EvidencePanel>
    </article>
  );
}

function ReferenceRow({
  evidence,
  number,
  onOpen,
}: {
  evidence: ReportEvidence;
  number: number;
  onOpen: () => void;
}) {
  return (
    <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:gap-3">
      <button
        type="button"
        onClick={onOpen}
        aria-label={`在证据面板中查看 [E${number}]`}
        className="press w-fit shrink-0 cursor-pointer rounded-sm font-code text-xs text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        [E{number}]
      </button>
      <div className="min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpen}
          className="press block w-full cursor-pointer rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="line-clamp-2 block text-sm font-medium hover:underline">
            {evidence.document.title}
          </span>
        </button>
        <p className="mt-0.5 text-xs text-muted-foreground">
          来源 {evidence.document.source_id} · v
          {evidence.cited_document_version ?? "未记录"} ·{" "}
          {formatDateTime(evidence.document.published_at)}
        </p>
      </div>
    </div>
  );
}

function originKindLabel(kind: string): string {
  switch (kind) {
    case "canonical_url":
      return "页面声明的 canonical 链接";
    case "article_url":
      return "同一文章地址";
    case "external_id":
      return "同一 feed 条目标识";
    default:
      return kind;
  }
}

function EvidenceRow({
  evidence,
  cited,
  originGroup,
  index,
}: {
  evidence: ReportEvidence;
  cited: boolean;
  index: number;
  originGroup?: OriginGroup;
}) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {index >= 0 ? (
          <span className="font-code text-xs text-muted-foreground">
            [E{index + 1}]
          </span>
        ) : null}
        <p className="min-w-0 flex-1 text-sm font-medium">
          {evidence.document.title}
        </p>
        {cited ? <Badge variant="info">报告已引用</Badge> : null}
        {originGroup?.merged ? (
          <Badge variant="outline">
            同一原件（{originGroup.document_count} 份）
          </Badge>
        ) : null}
        {evidence.chunk_available ? (
          <Badge variant="success">片段可读</Badge>
        ) : (
          <Badge variant="destructive">片段缺失</Badge>
        )}
      </div>
      <div className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3">
        <p>
          <span className="text-muted-foreground">来源：</span>
          {evidence.document.source_id}
        </p>
        {evidence.origin?.kind ? (
          <p>
            <span className="text-muted-foreground">来源声明：</span>
            {originKindLabel(evidence.origin.kind)}
          </p>
        ) : null}
        <p>
          <span className="text-muted-foreground">引用版本：</span>v
          {evidence.cited_document_version ?? "未记录"}
          {evidence.version_matches ? (
            <Badge variant="success" className="ml-2">
              一致
            </Badge>
          ) : (
            <Badge variant="destructive" className="ml-2">
              不一致
            </Badge>
          )}
        </p>
        <p>
          <span className="text-muted-foreground">可读版本：</span>v
          {evidence.document_version ?? "不可读"}
        </p>
        <p>
          <span className="text-muted-foreground">位置：</span>
          {evidence.position === null
            ? "未记录"
            : `片段 ${evidence.position + 1}`}
        </p>
        <p>
          <span className="text-muted-foreground">发布时间：</span>
          {formatDateTime(evidence.document.published_at)}
        </p>
        <p>
          <span className="text-muted-foreground">来源更新时间：</span>
          {formatDateTime(evidence.document.source_updated_at)}
        </p>
        <p>
          <span className="text-muted-foreground">采集时间：</span>
          {formatDateTime(evidence.document.collected_at)}
        </p>
        <p>
          <span className="text-muted-foreground">完整度：</span>
          {statusLabel(evidence.document.completeness)}
        </p>
        <p>
          <span className="text-muted-foreground">解析批次：</span>{" "}
          {evidence.parse_is_current ? "当前成功批次" : "历史批次"}
        </p>
        <p>
          <span className="text-muted-foreground">采集指针：</span>{" "}
          {evidence.is_current_collection_pointer
            ? "当前最新"
            : "历史版本"}
        </p>
      </div>

      <div className="text-sm leading-7">
        {evidence.chunk_available && evidence.text ? (
          <p className="whitespace-pre-wrap">{evidence.text}</p>
        ) : (
          <p className="text-destructive">
            报告保存的片段无法从当前仓库读取。仍然保留其来源、版本和时间信息。
          </p>
        )}
        {evidence.locator !== null && evidence.locator !== undefined ? (
          <details className="mt-2 text-xs text-muted-foreground">
            <summary className="min-h-11 cursor-pointer py-3 font-medium text-foreground sm:min-h-0 sm:py-0">
              原始定位
            </summary>
            <pre className="mt-2 max-h-48 overflow-auto rounded-lg bg-muted p-3 whitespace-pre-wrap">
              {formatValue(evidence.locator)}
            </pre>
          </details>
        ) : null}
      </div>

      {evidence.facts?.length ? (
        <div className="space-y-2">
          <p className="text-sm font-medium">关联 Fact</p>
          <FactTable facts={evidence.facts} />
        </div>
      ) : null}

      <div className="border-t border-border pt-3">
        <p className="mb-2 text-xs font-medium">在确认片段与版本后查看原件</p>
        <OriginalLinks original={evidence.original} />
      </div>
    </section>
  );
}
