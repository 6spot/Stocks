import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  createMemoryRouter,
  MemoryRouter,
  Route,
  Routes,
  RouterProvider,
} from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { documentDetailSchema } from "@/api/schemas";
import { AppRouter } from "@/app/router";
import { useSessionStore } from "@/auth/session-store";
import { DocumentDetailPage } from "@/features/documents/document-detail-page";

const {
  searchMock,
  documentsMock,
  sourcesMock,
  documentMock,
  documentFactsMock,
} = vi.hoisted(() => ({
  searchMock: vi.fn(),
  documentsMock: vi.fn(),
  sourcesMock: vi.fn(),
  documentMock: vi.fn(),
  documentFactsMock: vi.fn(),
}));

vi.mock("@/api/dashboard", () => ({
  dashboardApi: {
    search: searchMock,
    documents: documentsMock,
    sources: sourcesMock,
    document: documentMock,
    documentFacts: documentFactsMock,
    retryProcessing: vi.fn(),
  },
  originalEndpoint: (id: string) => `/api/documents/${id}/original`,
  downloadEndpoint: (id: string) =>
    `/api/documents/${id}/original?download=true`,
}));

function renderAppRouter(initialEntry: string) {
  useSessionStore.setState({ status: "authenticated" });
  const router = createMemoryRouter(
    [
      {
        path: "*",
        element: <AppRouter />,
      },
    ],
    { initialEntries: [initialEntry] },
  );
  return { router, ...render(<RouterProvider router={router} />) };
}

// Mirrors the production /api/documents/{id} payload: current_chunks carries
// {items, next_cursor, count, limit} without has_more, and `original` embeds
// the read endpoint.
const documentId = "d4866e9c-3033-47cb-ab8c-731b4cb8eba7";
const parseBatchId = "79093c6d-02ea-4a08-b932-6fee15b24fca";

const documentSummary = {
  id: documentId,
  source_id: "sec_press_releases",
  dedupe_key:
    "e2a521a4b4eaa6ecf3c2fcef830ae5407ad1d6c558b7cb328208c03fc672fd2d",
  version: 1,
  title: "Hyperscaler raises data-center capex outlook",
  original_url: "https://www.sec.gov/newsroom/example",
  published_at: "2026-09-17T12:55:00Z",
  source_updated_at: null,
  collected_at: "2026-10-24T13:56:12.609201Z",
  trust_tier: "T1",
  completeness: "complete",
  fetch_error: null,
  content_type: "text/html; charset=utf-8",
  content_size: 68749,
  content_hash:
    "cefb0f6a1ec0b47d0d3a948279beb66318f8fce6f43fb4e59dd7ee259fde9f5c",
  snapshot_key: `sources/sec_press_releases/${documentId}/v1`,
  classification: { topics: ["capital_expenditure"] },
  collection_state: {
    source_id: "sec_press_releases",
    dedupe_key:
      "e2a521a4b4eaa6ecf3c2fcef830ae5407ad1d6c558b7cb328208c03fc672fd2d",
    latest_document_id: documentId,
    completeness: "complete",
    fetch_error: null,
    published_at: "2026-09-17T12:55:00Z",
    source_updated_at: null,
    last_attempted_at: "2026-10-24T13:56:12.609201Z",
  },
  parse_state: {
    status: "completed",
    processor_version: "semantic-text-v3",
    latest_batch_id: parseBatchId,
    current_batch_id: parseBatchId,
    chunk_count: 5,
    error: null,
    attempted_at: "2026-10-24T13:56:17.017718Z",
  },
  embedding_state: {
    status: "completed",
    current: true,
    parse_batch_id: parseBatchId,
    last_attempt_parse_batch_id: parseBatchId,
    model_alias: "embedding",
    model_name: "workbuddy/bge-m3",
    dimensions: 1024,
    chunk_count: 5,
    indexed_count: 5,
    unindexed_count: 0,
    error: null,
    attempted_at: "2026-10-24T16:00:36.576327Z",
  },
};

const documentDetailPayload = {
  document: documentSummary,
  processing_stages: [
    {
      stage: "parse",
      status: "completed",
      attempts: 1,
      wait_reason: null,
      error: null,
    },
  ],
  collection_state: documentSummary.collection_state,
  parse_state: documentSummary.parse_state,
  embedding_state: documentSummary.embedding_state,
  is_current_collection_pointer: true,
  versions: {
    items: [
      {
        document_id: documentId,
        version: 1,
        content_hash:
          "cefb0f6a1ec0b47d0d3a948279beb66318f8fce6f43fb4e59dd7ee259fde9f5c",
        content_size: 68749,
        content_type: "text/html; charset=utf-8",
        completeness: "complete",
        collected_at: "2026-10-24T13:56:12.609201Z",
        is_current_collection_pointer: true,
      },
    ],
    next_cursor: null,
    has_more: false,
    limit: 20,
  },
  current_chunks: {
    items: [
      {
        chunk_id: "0f0e1d2c-3b4a-4c5d-8e9f-0a1b2c3d4e5f",
        position: 0,
        text: "Operators raised data-center capital expenditure guidance for the coming fiscal year.",
        locator: { version: 1, segments: [] },
      },
    ],
    next_cursor: "0",
    count: 5,
    limit: 20,
  },
  original: {
    stored: true,
    readable: true,
    storage_key: `sources/sec_press_releases/${documentId}/v1`,
    content_type: "text/html; charset=utf-8",
    content_size: 68749,
    content_hash:
      "cefb0f6a1ec0b47d0d3a948279beb66318f8fce6f43fb4e59dd7ee259fde9f5c",
    endpoint: `/api/documents/${documentId}/original`,
    document_id: documentId,
  },
};

const factsPayload = {
  items: [
    {
      id: "fddf3709-8ef1-4a89-9c4f-9e0c36776177",
      document_id: documentId,
      fact_type: "guidance_update",
      origin_method: "llm_extraction",
      evidence_ref: {
        kind: "chunk",
        chunk_id: "0f0e1d2c-3b4a-4c5d-8e9f-0a1b2c3d4e5f",
        position: 1,
        parse_batch_id: parseBatchId,
      },
      subject_name: "Hyperscaler Inc.",
      symbol: null,
      metric_id: "capex_guidance",
      statement: "Data-center capital expenditure guidance was raised.",
      value: 12.5,
      unit: "USD billions",
      period_start: "2027-01-01T00:00:00Z",
      period_end: "2027-12-31T00:00:00Z",
      available_at: "2026-10-24T14:00:00Z",
      attributes: { model_ref: "fact_extraction", model_alias: "research" },
      processor_version: "fact-extraction-v3",
      created_at: "2026-10-24T14:00:00Z",
    },
  ],
  next_cursor: null,
  has_more: false,
  limit: 200,
};

// Minimal empty payloads so the intelligence page can mount when the context
// link navigates there; assertions only cover navigation and the context call.
function mockNeighborPages() {
  searchMock.mockResolvedValue({
    mode: "context",
    query: "",
    filters: { source_id: null },
    coverage: {
      current_documents: 0,
      indexed_documents: 0,
      failed_documents: 0,
      documents_without_complete_index: 0,
      current_chunks: 0,
      indexed_chunks: 0,
      unindexed_chunks: 0,
    },
    truncated: false,
    hits: [],
  });
  documentsMock.mockResolvedValue({
    items: [],
    next_cursor: null,
    has_more: false,
    limit: 50,
  });
  sourcesMock.mockResolvedValue({
    items: [],
    next_cursor: null,
    has_more: false,
    limit: 200,
    configuration_error: null,
  });
}

beforeEach(() => {
  documentMock.mockReset();
  documentFactsMock.mockReset();
  searchMock.mockReset();
  documentsMock.mockReset();
  sourcesMock.mockReset();
});

afterEach(() => {
  useSessionStore.setState({ status: "idle", session: null, error: null });
});

describe("DocumentDetailPage", () => {
  it("accepts the captured production document payload", () => {
    expect(
      documentDetailSchema.safeParse(documentDetailPayload).success,
    ).toBe(true);
  });

  it("renders the document details for the routed id", async () => {
    documentMock.mockResolvedValue(documentDetailPayload);
    documentFactsMock.mockResolvedValue(factsPayload);
    renderAppRouter(`/documents/${documentId}`);

    const article = await screen.findByRole("article", {
      name: "Document 详情",
    });
    expect(
      within(article).getByText(
        "Hyperscaler raises data-center capex outlook",
      ),
    ).toBeVisible();
    expect(documentMock).toHaveBeenCalledWith(documentId, expect.anything());
    expect(documentFactsMock).toHaveBeenCalledWith(
      documentId,
      expect.anything(),
    );
    expect(
      within(article).getByText(
        "Data-center capital expenditure guidance was raised.",
      ),
    ).toBeVisible();
  });

  it("keeps source, original and research exits reachable", async () => {
    documentMock.mockResolvedValue(documentDetailPayload);
    documentFactsMock.mockResolvedValue(factsPayload);
    renderAppRouter(`/documents/${documentId}`);

    const article = await screen.findByRole("article", {
      name: "Document 详情",
    });
    expect(
      within(article).getByRole("link", { name: "查看来源配置" }),
    ).toHaveAttribute("href", "/sources");
    expect(
      within(article).getByRole("link", { name: "查看安全原件" }),
    ).toHaveAttribute("href", `/api/documents/${documentId}/original`);
    // The context bar keeps the intelligence exit reachable from the trail.
    expect(
      within(screen.getByRole("navigation", { name: "面包屑" })).getByRole(
        "link",
        { name: "情报检索" },
      ),
    ).toHaveAttribute("href", "/intelligence");
  });

  it("links chunk context back to the intelligence page", async () => {
    documentMock.mockResolvedValue(documentDetailPayload);
    documentFactsMock.mockResolvedValue(factsPayload);
    mockNeighborPages();
    const { router } = renderAppRouter(`/documents/${documentId}`);

    await screen.findByRole("article", { name: "Document 详情" });
    await userEvent.click(
      screen.getByRole("button", { name: "读取相邻片段上下文" }),
    );

    expect(router.state.location.pathname).toBe("/intelligence");
    expect(router.state.location.search).toBe(
      `?chunk=0f0e1d2c-3b4a-4c5d-8e9f-0a1b2c3d4e5f`,
    );
    await waitFor(() =>
      expect(searchMock).toHaveBeenCalledWith(
        {
          chunkId: "0f0e1d2c-3b4a-4c5d-8e9f-0a1b2c3d4e5f",
          radius: 1,
        },
        expect.anything(),
      ),
    );
  });

  it("explains an invalid address instead of fetching", () => {
    render(
      <MemoryRouter initialEntries={["/documents"]}>
        <Routes>
          <Route path="/documents" element={<DocumentDetailPage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByText("文档地址无效")).toBeVisible();
    expect(documentMock).not.toHaveBeenCalled();
  });
});
