import { ArrowLeft, CalendarRange, FileSearch, Search } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { dashboardApi } from "@/api/dashboard";
import { EmptyPanel, ErrorPanel, LoadingPanel } from "@/components/async-state";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useResource } from "@/hooks/use-resource";
import { formatDateTime, shortId } from "@/lib/format";
import { gapLabel, statusLabel } from "@/lib/labels";
import { documentPath } from "@/lib/links";
import { useContextBar } from "@/components/context-bar";

type SearchMode = "semantic" | "exact";

function parseMode(value: string | null): SearchMode {
  return value === "exact" ? "exact" : "semantic";
}

function dateInputToIso(value: string, end = false): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(`${value}T${end ? "23:59:59" : "00:00:00"}`);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function IntelligencePage() {
  useContextBar([{ label: "情报检索", to: "/intelligence" }], "证据");
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const query = params.get("q") ?? "";
  const exact = params.get("exact") ?? "";
  const contextChunk = params.get("chunk");
  const radius = Number.parseInt(params.get("radius") ?? "1", 10);
  const mode = parseMode(params.get("mode"));
  const sourceId = params.get("source") ?? "";
  const [queryDraft, setQueryDraft] = useState(query || exact);
  const [modeDraft, setModeDraft] = useState<SearchMode>(mode);
  // Deep links carry source; the collapsed filter panel would hide that
  // context, so it starts open only when one is set.
  const [filtersOpen, setFiltersOpen] = useState(
    Boolean(params.get("source")),
  );

  useEffect(() => {
    setQueryDraft(query || exact);
    setModeDraft(mode);
  }, [exact, mode, query]);

  const searchResults = useResource(
    (signal) =>
      contextChunk
        ? dashboardApi.search(
            {
              chunkId: contextChunk,
              radius: Number.isFinite(radius) ? radius : 1,
            },
            signal,
          )
        : dashboardApi.search(
            {
              query: mode === "semantic" ? query : null,
              exact: mode === "exact" ? exact : null,
              sourceId: sourceId || null,
              publishedFrom: dateInputToIso(params.get("published_from") ?? ""),
              publishedTo: dateInputToIso(
                params.get("published_to") ?? "",
                true,
              ),
              collectedFrom: dateInputToIso(params.get("collected_from") ?? ""),
              collectedTo: dateInputToIso(
                params.get("collected_to") ?? "",
                true,
              ),
            },
            signal,
          ),
    [
      contextChunk,
      exact,
      mode,
      params.get("collected_from"),
      params.get("collected_to"),
      params.get("published_from"),
      params.get("published_to"),
      query,
      radius,
      sourceId,
    ],
  );
  const recentDocuments = useResource(
    (signal) => dashboardApi.documents({ limit: 50 }, signal),
    [],
  );
  const sources = useResource((signal) => dashboardApi.sources(signal), []);

  function updateParams(updates: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(updates)) {
      if (value) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }
    setParams(next, { replace: true });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = queryDraft.trim();
    if (!value) {
      return;
    }
    updateParams({
      mode: modeDraft,
      q: modeDraft === "semantic" ? value : null,
      exact: modeDraft === "exact" ? value : null,
      chunk: null,
    });
  }

  function exitContext() {
    updateParams({ chunk: null, q: query || exact || null });
  }

  const hasSearch = Boolean(contextChunk || query || exact);
  const results = hasSearch ? searchResults : recentDocuments;

  function openDocument(documentId: string) {
    navigate(documentPath(documentId));
  }

  const searchActive =
    hasSearch && !searchResults.loading && !searchResults.error;

  return (
    <div className="space-y-6">
      <PageHeader title="情报检索" />

      <div className="space-y-3">
        <Tabs
          value={modeDraft}
          onValueChange={(value) => setModeDraft(parseMode(String(value)))}
        >
          <TabsList aria-label="检索方式">
            <TabsTrigger value="semantic">
              <FileSearch aria-hidden="true" />
              语义
            </TabsTrigger>
            <TabsTrigger value="exact">
              <Search aria-hidden="true" />
              精确
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <form className="grid gap-3" onSubmit={submit}>
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor="intelligence-query" className="sr-only">
              {modeDraft === "semantic" ? "语义检索问题" : "股票代码或指标编号"}
            </label>
            <Input
              id="intelligence-query"
              value={queryDraft}
              onChange={(event) => setQueryDraft(event.target.value)}
              placeholder={
                modeDraft === "semantic"
                  ? "例如：美联储降息对市场的影响"
                  : "例如：NVDA、cpi_yoy"
              }
              className="h-10 flex-1"
            />
            <Button type="submit" size="lg">
              <Search aria-hidden="true" />
              检索
            </Button>
          </div>

          <details
            className="rounded-lg border border-border p-3"
            open={filtersOpen}
            onToggle={(event) =>
              setFiltersOpen((event.target as HTMLDetailsElement).open)
            }
          >
            <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium sm:min-h-0 sm:py-0">
              <span className="inline-flex items-center gap-2">
                <CalendarRange aria-hidden="true" className="size-4" />
                来源与时间筛选
              </span>
            </summary>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
              <label className="grid gap-1 text-xs font-medium">
                来源
                <select
                  className="h-9 rounded-lg border border-input bg-background px-2 text-sm"
                  value={sourceId}
                  onChange={(event) =>
                    updateParams({ source: event.target.value || null })
                  }
                >
                  <option value="">全部来源</option>
                  {sources.data?.items.map((source) => (
                    <option key={source.source_id} value={source.source_id}>
                      {source.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="grid gap-1 text-xs font-medium">
                发布时间起
                <Input
                  type="date"
                  value={params.get("published_from") ?? ""}
                  onChange={(event) =>
                    updateParams({
                      published_from: event.target.value || null,
                    })
                  }
                />
              </label>
              <label className="grid gap-1 text-xs font-medium">
                发布时间止
                <Input
                  type="date"
                  value={params.get("published_to") ?? ""}
                  onChange={(event) =>
                    updateParams({
                      published_to: event.target.value || null,
                    })
                  }
                />
              </label>
              <label className="grid gap-1 text-xs font-medium">
                采集时间起
                <Input
                  type="date"
                  value={params.get("collected_from") ?? ""}
                  onChange={(event) =>
                    updateParams({
                      collected_from: event.target.value || null,
                    })
                  }
                />
              </label>
              <label className="grid gap-1 text-xs font-medium">
                采集时间止
                <Input
                  type="date"
                  value={params.get("collected_to") ?? ""}
                  onChange={(event) =>
                    updateParams({
                      collected_to: event.target.value || null,
                    })
                  }
                />
              </label>
            </div>
          </details>
        </form>
      </div>

      {contextChunk ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-muted p-3 text-sm">
          <span>当前显示片段 {shortId(contextChunk)} 的相邻上下文。</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exitContext}
          >
            <ArrowLeft aria-hidden="true" />
            返回检索结果
          </Button>
        </div>
      ) : null}

      <section aria-label="检索结果" className="min-w-0">
        {results.loading ? (
          <LoadingPanel label="正在读取检索结果" />
        ) : results.error ? (
          <ErrorPanel
            message={results.error.message}
            onRetry={results.refresh}
          />
        ) : !results.data ? (
          <EmptyPanel title="输入条件开始检索" />
        ) : searchActive && searchResults.data ? (
          <SearchHits
            data={searchResults.data}
            onSelectDocument={openDocument}
          />
        ) : (
          <Documents
            items={recentDocuments.data?.items ?? []}
            onSelect={openDocument}
          />
        )}
      </section>
    </div>
  );
}

function SearchHits({
  data,
  onSelectDocument,
}: {
  data: Awaited<ReturnType<typeof dashboardApi.search>>;
  onSelectDocument: (documentId: string) => void;
}) {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          {data.mode === "context"
            ? "上下文片段"
            : data.mode === "exact"
              ? "精确命中"
              : "语义命中"}
          <Badge variant="outline">证据</Badge>
          <span className="text-muted-foreground">{data.hits.length} 个</span>
        </p>
        {data.truncated ? <Badge variant="warning">结果已截断</Badge> : null}
      </div>
      {data.coverage ? (
        <p className="text-xs leading-relaxed text-muted-foreground">
          索引覆盖 {data.coverage.indexed_chunks} /{" "}
          {data.coverage.current_chunks} 个片段 ·{" "}
          {data.coverage.documents_without_complete_index} 个 Document
          尚未完整索引
        </p>
      ) : null}
      {data.hits.length ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>标题</TableHead>
              <TableHead>来源</TableHead>
              <TableHead className="text-right">版本</TableHead>
              <TableHead>完整度</TableHead>
              <TableHead>发布时间</TableHead>
              <TableHead className="text-right">相似度</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.hits.map((hit) => (
              <HitRow
                key={hit.chunk_id}
                hit={hit}
                onSelect={() => onSelectDocument(hit.document_id)}
              />
            ))}
          </TableBody>
        </Table>
      ) : (
        <EmptyPanel
          title="没有命中已保存片段"
          description="这表示当前查询没有返回结果；请同时检查上方索引覆盖，不能据此推断资料不存在。"
        />
      )}
    </div>
  );
}

function HitRow({
  hit,
  onSelect,
}: {
  hit: Awaited<ReturnType<typeof dashboardApi.search>>["hits"][number];
  onSelect: () => void;
}) {
  return (
    <TableRow>
      <TableCell className="max-w-80">
        <button
          type="button"
          aria-label={`打开 ${hit.title} 的文档详情`}
          onClick={onSelect}
          className="block w-full min-w-0 cursor-pointer text-left"
        >
          <span className="line-clamp-2 block text-sm font-medium">
            {hit.title}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground">
            片段 {hit.position + 1}
          </span>
        </button>
      </TableCell>
      <TableCell className="text-xs text-muted-foreground">
        {hit.source_id}
      </TableCell>
      <TableCell className="text-right text-xs tabular-nums">
        v{hit.version}
      </TableCell>
      <TableCell>
        <StatusBadge status={hit.completeness} />
      </TableCell>
      <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
        {formatDateTime(hit.published_at)}
      </TableCell>
      <TableCell className="text-right text-xs tabular-nums">
        {hit.similarity !== null ? hit.similarity.toFixed(3) : ""}
      </TableCell>
    </TableRow>
  );
}
function Documents({
  items,
  onSelect,
}: {
  items: Awaited<ReturnType<typeof dashboardApi.documents>>["items"];
  onSelect: (documentId: string) => void;
}) {
  if (!items.length) {
    return (
      <EmptyPanel
        title="仓库中还没有 Document"
        description="可以先去任务页执行采集，或检查来源配置。"
      />
    );
  }
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium">最近采集</p>
        <Badge variant="outline">原始文档</Badge>
        <Badge variant="outline">{items.length}</Badge>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>标题</TableHead>
            <TableHead>来源</TableHead>
            <TableHead className="text-right">版本</TableHead>
            <TableHead>完整度</TableHead>
            <TableHead>发布时间</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((document) => (
            <TableRow key={document.id}>
              <TableCell className="max-w-80">
                <button
                  type="button"
                  aria-label={`打开 ${document.title} 的文档详情`}
                  onClick={() => onSelect(document.id)}
                  className="block w-full min-w-0 cursor-pointer text-left"
                >
                  <span className="line-clamp-2 block text-sm font-medium">
                    {document.title}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    解析{" "}
                    {statusLabel(document.parse_state?.status ?? "missing")}
                    {" · 索引 "}{" "}
                    {statusLabel(
                      document.embedding_state?.status ?? "pending",
                    )}
                    {document.embedding_state?.current
                      ? " · 当前批次"
                      : " · 非当前批次"}
                  </span>
                  {document.fetch_error?.message ? (
                    <span className="mt-0.5 block text-xs text-destructive">
                      {gapLabel(document.fetch_error.code ?? "获取失败")}：
                      {document.fetch_error.message}
                    </span>
                  ) : null}
                </button>
              </TableCell>
              <TableCell className="text-xs text-muted-foreground">
                {document.source_id}
              </TableCell>
              <TableCell className="text-right text-xs tabular-nums">
                v{document.version}
              </TableCell>
              <TableCell>
                <StatusBadge status={document.completeness} />
              </TableCell>
              <TableCell className="text-xs whitespace-nowrap text-muted-foreground">
                {formatDateTime(document.published_at)}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
