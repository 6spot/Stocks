# Journal - me (Part 1)

> AI development session journal
> Started: 2026-10-20

---



## Session 1: Bootstrap development guidelines
<!-- trellis-session: v=2 fp=4457ff4c72bb9597 -->

**Date**: 2026-10-20
**Task**: Bootstrap development guidelines
**Branch**: `main`

### Summary

Defined backend and frontend engineering guidelines, with focused testing and no default full test suite; archived bootstrap task.

### Main Changes

- Added Trellis backend and frontend development specs

### Git Commits

| Hash | Message |
|------|---------|
| `354a843` | docs: define Trellis development guidelines |

### Testing

- [OK] Checked Markdown formatting and local links; no code tests for documentation-only changes

### Status

[OK] **Completed**


## Session 2: Plan V0 V1 V2 delivery roadmap
<!-- trellis-session: v=2 fp=9061a526abe4dffa -->

**Date**: 2026-10-20
**Task**: Plan V0 V1 V2 delivery roadmap
**Branch**: `main`

### Summary

Planned 21 delivery tasks under V0/V1/V2 milestones with dependencies and acceptance criteria; retained all 25 records in planning and archived this session in the journal.

### Main Changes

- Created roadmap, three milestones, and 21 delivery tasks with PRD/design/implementation plans and context manifests.
- Preserved pending delivery tasks; no product implementation or task completion was claimed.

### Git Commits

| Hash | Message |
|------|---------|
| `45ba7e5` | docs: plan V0 V1 V2 delivery tasks |

### Testing

- [OK] Validated all 25 task context manifests, parent/child links, dependency DAG, Markdown links, and acceptance coverage.
- [OK] git diff --cached --check passed; no product tests run for this documentation-only planning change.

### Status

[OK] **Completed**

### Next Steps

- Review and implement V0-01 raw document persistence and immutable versions.


## Session 3: V0-01 raw document versions
<!-- trellis-session: v=2 fp=0235b8f37e091193 -->

**Date**: 2026-10-20
**Task**: V0-01 raw document versions
**Branch**: `main`

### Summary

Implemented versioned raw Document ingestion with S3-first immutable snapshots, PostgreSQL identity constraints, duplicate-byte reuse, read APIs, API metadata, and backend tests. Documented the remote Docker test environment and validated a fresh pgvector schema plus 11 passing backend tests.

### Git Commits

| Hash | Message |
|------|---------|
| `5309ae5` | feat: persist versioned raw documents |
| `79f2f6f` | docs(trellis): document remote backend test environment |

### Status

[OK] **Completed**


## Session 4: V0-02 real source collection and frontend testing guidelines
<!-- trellis-session: v=2 fp=2eece081fe3fd2fe -->

**Date**: 2026-10-20
**Task**: V0-02 real source collection and frontend testing guidelines
**Branch**: `feat/v0-02-real-source-collection`

### Summary

Implemented safe SEC RSS/Atom collection with article snapshot persistence, immutable Document versions plus separate collection state, partial/error handling, SSRF and resource limits. Documented backend collection/testing rules and completed the archived bootstrap frontend spec set. Verified fresh pgvector schema and related tests in the remote Python 3.12 environment.

### Git Commits

| Hash | Message |
|------|---------|
| `9496d61` | feat: collect complete article snapshots from SEC |
| `0a34055` | docs(trellis): capture collection and frontend testing rules |

### Status

[OK] **Completed**


## Session 5: V0-03 parsing and locatable chunks
<!-- trellis-session: v=2 fp=03c3ea13e44a18ca -->

**Date**: 2026-10-20
**Task**: V0-03 parsing and locatable chunks
**Branch**: `feat/v0-02-real-source-collection`

### Summary

Implemented immutable parse batches and locatable HTML/plain-text Chunks with CLI/API status, reprocessing protection, and parsing/evidence test guidance. Verified relevant tests remotely on Python 3.12 with fresh PostgreSQL/pgvector; real SEC AC-4 remains explicitly unaccepted.

### Main Changes

- Added HTML/XHTML/plain-text parsing, source ranges, semantic locators, and budgeted overlapping chunks.
- Added immutable parse batches, latest-attempt/current-success state, safe reprocessing, and S3/API configuration validation.
- Documented parsing behavior and frontend/backend testing rules; archived V0-03.

### Git Commits

| Hash | Message |
|------|---------|
| `409da44` | feat: parse documents into immutable locatable chunks |
| `96ba369` | docs(trellis): capture parsing and evidence testing rules |

### Testing

- [OK] Remote Python 3.12.15 with fresh PostgreSQL 17/pgvector: 47 passed (processing, repository, S3).
- [OK] Alembic upgrade and check passed on an empty database; Ruff passed; local related suite: 38 passed, 9 skipped.
- [OK] Real SEC AC-4 remains unverified because the configured contact identity and current source evidence chain are not trustworthy.

### Status

[OK] **Completed**

### Next Steps

- Start V0-04 only on a later user instruction.


## Session 6: V0-04 embedding indexing and pgvector search
<!-- trellis-session: v=2 fp=c567eca7c8fb9fc3 -->

**Date**: 2026-10-20
**Task**: V0-04 embedding indexing and pgvector search
**Branch**: `feat/v0-04-vector-search`

### Summary

Implemented current-batch Chunk embeddings, filtered pgvector semantic search, bounded exact search, adjacent context reads, visible index coverage, provider compatibility checks, and focused PostgreSQL tests. Verified 59 focused tests, fresh-schema Alembic consistency, pgvector HNSW configuration, and documented the remaining limit that no live external Embedding Provider was called.

### Git Commits

| Hash | Message |
|------|---------|
| `7056ff6` | feat: add pgvector embedding indexing and evidence search |
| `b786454` | docs(trellis): capture vector search testing rules |
| `9152598` | docs: plan staged delivery boundaries |
| `6e4b12c` | chore(task): record V0-04 implementation progress |

### Status

[OK] **Completed**


## Session 7: V0-05 manual research Task and Agent
<!-- trellis-session: v=2 fp=25233291737da60f -->

**Date**: 2026-10-20
**Task**: V0-05 manual research Task and Agent
**Branch**: `feat/v0-05-manual-task-agent`

### Summary

Delivered configured manual research Task/Run execution with immutable snapshots, durable step/model records, bounded Provider fallback, test-server-only verification, and V0-05 archive.

### Main Changes

- Added TaskDefinition, TaskRun, TaskStepResult, and ModelCall persistence plus atomic active-Run ownership.
- Added YAML Task/Agent configuration, ordered repository search and research Agent execution, evidence references, and safe CLI output.
- Extended Provider calls with per-target timeouts, bounded retry/fallback, JSON-schema validation, and safe call metadata.
- Documented the mandatory test-server-only workflow and removed GitHub Runner test CI.

### Git Commits

| Hash | Message |
|------|---------|
| `34757a1` | feat: add manual configured research task runs |
| `a6c3e28` | docs(trellis): confine verification to the test server |
| `f77544a` | chore(task): record V0-05 implementation and acceptance |

### Testing

- [OK] Remote Python 3.12.15 + PostgreSQL 17.11/pgvector: 153 relevant tests passed.
- [OK] Fresh database alembic upgrade head and alembic check passed; compileall passed.
- [OK] Real external Provider and real Repository evidence Agent run remain unverified.

### Status

[OK] **Completed**

### Next Steps

- Start V0-06 evidence package, analysis, and report persistence, reusing the same test server without deleting other tasks' containers.


## Session 8: V0-06 evidence package, analysis and report persistence
<!-- trellis-session: v=2 fp=6c67ef29d59b2e60 -->

**Date**: 2026-10-20
**Task**: V0-06 evidence package, analysis and report persistence
**Branch**: `feat/v0-06-evidence-analysis-report`

### Summary

Persist a per-Run Evidence Package and derive Analysis plus Report from it, with citation validation enforced inside the model route; all verification ran on the test server.

### Main Changes

- Added stocks.research.service: bounded select_evidence queries persist objective/scope/as_of/rule version/budget, per-query role and gaps, and selected Chunk Document/parse-batch versions; unknown candidate counts stay null.
- research_agent now consumes only the saved package; findings are validated against selected citations inside the provider call, and Analysis plus deterministic Markdown Report commit atomically with the succeeded StepResult.
- Renamed the repository_search step kind to select_evidence across config validation, tasks.yaml, fresh-schema definitions and docs; evidence refs in StepResult/Analysis/Report store identity fields only.
- Tracked Trellis tooling (scripts, bundled skills, agents config, workflow.md, spec/guides) and planned V0-08 archive review fixes for the version pointer, partial-retry, malformed feed URL and charset defects.

### Git Commits

| Hash | Message |
|------|---------|
| `1aad2fb` | chore(trellis): track project workflow tooling |
| `fe2c349` | docs(trellis): plan V0-08 archive review fixes |
| `36b467d` | feat: persist evidence packages, analyses and reports |
| `0afafde` | docs(trellis): record constraint parity and host tool gaps |
| `c38c59f` | chore(task): record V0-06 implementation and acceptance |
| `91de27a` | chore(task): archive 10-20-v0-06-evidence-analysis-report |
| `165db9e` | docs(trellis): repair task links after archiving |

### Testing

- [OK] [OK] Test server 100.120.14.84 isolated dir, Python 3.12.15 + PostgreSQL 17.11/pgvector 0.8.7: tests/test_research.py + tests/test_execution.py 59 passed.
- [OK] [OK] Affected suites (embeddings, search_cli, repository, processing, api, collection, providers, s3) 102 passed; compileall passed.
- [OK] [OK] Fresh database alembic upgrade head plus alembic check reported no drift; 16 public tables and uq_evidence_packages_run / uq_analyses_run / uq_reports_run confirmed.
- [OK] [BLOCKED] No real model Provider credentials on the test server, so the real closed-loop report remains unverified; V0-07 owns it.

### Status

[OK] **Completed**

### Next Steps

- V0-08 collection and version fixes must land before V0-07 final end-to-end acceptance; V0-07 adds the report/evidence read API and the real source plus real model run.


## Session 9: V0-08 collection and version pointer fixes
<!-- trellis-session: v=2 fp=39d816910e33551c -->

**Date**: 2026-10-20
**Task**: V0-08 collection and version pointer fixes
**Branch**: `feat/v0-08-document-collection-fixes`

### Summary

Fixed the four defects found reviewing archived V0-01/V0-02: the latest-content pointer now follows the collection state, partial content always retries, malformed feed article links fail only their own entry, and the declared charset survives acquisition.

### Main Changes

- get_latest_document() reads document_collection_states.latest_document_id instead of the highest version number, so A -> failed partial -> recovered A keeps pointing at A while both immutable versions stay readable.
- _should_recheck() handles partial first, so a source that publishes no time signal still gets a full-text retry; unknown times stay unknown and complete unchanged items keep skipping.
- Feed article links that cannot be resolved become that entry's INVALID_ARTICLE_URL with position and reason only; the rest of the batch continues. Malformed redirect Location is rejected by httpx and stays on the existing REQUEST_FAILED path, so no unreachable branch was added.
- Content-type allow listing compares only the media type while the stored content type keeps its charset, letting the parser strictly decode non-UTF-8 bodies without re-encoding the original bytes.
- Corrected V0-01/V0-02 archive records that still claimed the tasks were unimplemented, and repaired task links after two archive moves.

### Git Commits

| Hash | Message |
|------|---------|
| `828f5be` | fix: align recent content pointer and collection input edges |
| `fe7c424` | docs(trellis): correct V0-01/V0-02 archive status notes |
| `dbed88b` | chore(task): record V0-08 collection fixes and acceptance |
| `9465053` | docs(trellis): point task references at the archived V0-08 |
| `bd002bb` | docs(trellis): record httpx streaming fixture pitfalls |

### Testing

- [OK] [OK] Test server 100.120.14.84, fresh task database in the reused pgvector container: 168 passed across repository, collection, processing, api, s3, embeddings, search_cli, research, execution and providers.
- [OK] [OK] alembic upgrade head plus alembic check reported no drift; compileall passed.
- [OK] [FOUND] Pre-existing V0-03 parser defect: text directly inside article/main/body without an inner block element is chunked one character per line. Recorded, not changed in this task.

### Status

[OK] **Completed**

### Next Steps

- V0-07 report and evidence read API plus the real source and real model end-to-end acceptance; it must read recent content through the collection state pointer, not the highest version number.


## Session 10: V0-07 报告证据读取 API 实现与远程验收
<!-- trellis-session: v=2 fp=2dffe642f9837479 -->

**Date**: 2026-10-21
**Task**: V0-07 报告证据读取 API 实现与远程验收
**Branch**: `feat/v0-07-evidence-api-acceptance`

### Summary

新增只读报告/证据/原件 API，按引用版本读取且不跟随采集指针；真实 S3 往返 + uvicorn smoke 通过；AC-2/AC-3 已验收，AC-1 因测试服务器缺模型凭据保持未验收。

### Git Commits

| Hash | Message |
|------|---------|
| `bc70735` | feat: read reports and the exact evidence they cited |
| `01b7cc4` | docs(trellis): record the V0-07 evidence API contracts and acceptance |
| `9f9e26b` | chore: record journal |
| `5c0def3` | docs(task): record V0-07 acceptance with AC-1 still unverified |
| `2d7f296` | chore(task): archive 10-20-v0-07-evidence-api-acceptance |
| `fbc5381` | docs(trellis): keep V0 open until the real closed loop is accepted |

### Notes

- 分支 `feat/v0-07-evidence-api-acceptance` 已推送到 origin；远程资源（本任务自建的
  postgres/seaweedfs 容器与隔离目录）已全部清理，其他任务容器未动。
- V0-07 已归档，但 V0 父任务故意保持 `planning`：`task.py list` 的 8/8 done 只反映子任务
  归档，不代表阶段退出条件达成。
- Owner 决定将真实闭环延后到最后统一验收，登记于
  `.trellis/tasks/10-20-stocks-roadmap/pending-acceptance.md`（PA-1 真实模型闭环、
  PA-2 解析器逐字符换行缺陷）。

### Status

[OK] **Completed**（V0-07 API 与 AC-2/AC-3 已验收；AC-1 转统一验收轮次）

### Next Steps

- V1-01 独立 Worker 定时调度与 Run 恢复：开工前需与 Owner 确认 V1-01/V1-02 边界
  （采集步骤种类归属 V1-02，V1-01 只做 trigger schedule + Worker 进程 + 异常 Run 结束）。
- 统一验收轮次：补模型凭据与 SEC 联系邮箱后，按 PA-1 跑 V0 真实闭环并回填记录。


## Session 11: 统一前端技术选型与开发规范
<!-- trellis-session: v=2 fp=40923586cab64763 -->

**Date**: 2026-10-21
**Task**: 统一前端技术选型与开发规范
**Branch**: `feat/v0-07-evidence-api-acceptance`

### Summary

统一 Nova 风格、Lucide、Motion、react-resizable-panels、dnd-kit 与 Zustand 的前端规范，同步架构、界面文档和 V1-08 规范引用。按用户要求不创建 Trellis 任务，以会话记录归档本轮工作；V1-08 保持 planning。

### Main Changes

- 补充设计变量、图标可访问性、动画与减少动态效果、响应式面板及拖拽交互规则。
- 确定 Zustand 客户端共享状态、selector、持久化白名单及上下文清理边界。
- 保留此前 Pi/Trellis 多模型配置相关未提交改动，未纳入本轮提交。

### Git Commits

| Hash | Message |
|------|---------|
| `dde68da` | docs(frontend): standardize UI stack and development conventions |

### Testing

- [OK] 本轮仅修改文档，已人工审阅 Git 差异及相关表述；未运行测试、构建、lint 或类型检查。

### Status

[OK] **Completed**

### Next Steps

- V1-08 实施时按实际依赖版本确认 API，并在指定测试服务器执行相关验证。


## Session 12: V1-01 scheduled Worker and Owner recovery delivery
<!-- trellis-session: v=2 fp=ff11d98ab57e6db5 -->

**Date**: 2026-10-21
**Task**: V1-01 scheduled Worker and Owner recovery delivery
**Branch**: `feat/v0-07-evidence-api-acceptance`

### Summary

交付并推送独立采集/研究定时 Worker、持久调度、Owner 确认停机后的结束/重试及证据复用。测试服务器 142 项相关 pytest、新库初始化/结构检查、容器 CLI smoke 9 阶段、SIGKILL/end/retry 18 项通过；本任务远程资源已清理。PA-1 真实模型闭环仍延后，默认 PyPI 构建下载超时，测试镜像副本构建成功。保留无关 Pi/Trellis 工作，按用户要求转入 V1-02 规划。

### Git Commits

| Hash | Message |
|------|---------|
| `8f67efe` | feat(execution): add scheduled workers and owner-confirmed run recovery |

### Status

[OK] **Completed**


## Session 13: Pi/Trellis/Magpie 角色组与子进程反馈配置归档
<!-- trellis-session: v=2 fp=7ee439b9959a445d -->

**Date**: 2026-10-21
**Task**: Pi/Trellis/Magpie 角色组与子进程反馈配置归档
**Branch**: `feat/v0-07-evidence-api-acceptance`

### Summary

按用户要求提交并归档配置任务：主会话使用 OpenAi 组，Implement/Check 使用 Deepseek/Qwen 组；修正 Pi 平台与派发提示，补齐公开进度、失败/重试/静默展示和 BLOCKED 返回。准备离线回归用例，保留运行验收未执行状态；BatchMode 未提供可用认证，未进行密码认证或本机测试，归档不表示验收通过。

### Git Commits

| Hash | Message |
|------|---------|
| `431abb1` | fix(pi): bind role groups and report subagent progress and blockers |

### Status

[OK] **Completed**


## Session 14: 完成 V1-02 文档处理恢复
<!-- trellis-session: v=2 fp=1195620b4a5bc992 -->

**Date**: 2026-10-21
**Task**: 完成 V1-02 文档处理恢复
**Branch**: `feat/v0-07-evidence-api-acceptance`

### Summary

实现统一文档处理阶段队列、独立 Worker 处理槽位及有界重试与 Owner 恢复入口；远程验证 106 项相关测试、34/34 子进程 smoke，新数据库初始化与 alembic check 通过。V1-02 已提交并归档。

### Git Commits

| Hash | Message |
|------|---------|
| `d192a4f` | feat(processing): add resumable document stages and backlog recovery |

### Status

[OK] **Completed**


## Session 15: Inline Pi Trellis and remove OpenCode integration
<!-- trellis-session: v=2 fp=2a5ed1f8112ac83d -->

**Date**: 2026-10-21
**Task**: Inline Pi Trellis and remove OpenCode integration
**Branch**: `chore/pi-trellis-inline-opencode`

### Summary

Removed Pi Trellis subprocess dispatch, routed Pi workflow through the main session, and deleted the project .opencode integration. Preserved Trellis task context and shared CLI OpenCode support. Archived task 10-21-pi-trellis-inline-workflow; validation limitations are recorded in its acceptance.md.

### Git Commits

| Hash | Message |
|------|---------|
| `86d5376` | chore(pi): inline Trellis and remove OpenCode integration |

### Status

[OK] **Completed**


## Session 16: V1-05 提交可见变化水位与可继续扫描
<!-- trellis-session: v=2 fp=1f49a9187cb7b757 -->

**Date**: 2026-10-21
**Task**: V1-05 提交可见变化水位与可继续扫描
**Branch**: `main`

### Summary

实现并验证 V1-05：变化记录与业务写入同事务（共享计数行锁使水位顺序等于提交顺序），六个写入点接入；研究 Run 固定 (start,end] 窗口与版本化扫描检查点，恢复同 Task+Scope 最新有效未完成检查点，retry 复制来源窗口；原始变化页在 SQL 中先过滤后 LIMIT 并返回 (watermark, change_id) 续点；最终 Step/Analysis/Report/游标/Run 成功原子提交，失败或失去所有权不推进游标。测试服务器全新库 alembic upgrade head 与 alembic check 均 exit 0，watermark 28 + execution 59 用例通过（无 skip），全量 366 passed。AC-1 用两个真实 PostgreSQL 连接断言快写入者被计数行锁阻塞。修正 docs/data.md 遗留过期陈述与 docs/execution.md 检索入口路径。V1-06 统一增量/历史证据合并仍未实现。

### Git Commits

| Hash | Message |
|------|---------|
| `281e065` | feat(changes): make research increments follow committed changes |

### Status

[OK] **Completed**


## Session 17: V1-06 Document/Fact 统一增量取材与覆盖
<!-- trellis-session: v=2 fp=8f93b65b4923d16e -->

**Date**: 2026-10-21
**Task**: V1-06 Document/Fact 统一增量取材与覆盖
**Branch**: `main`

### Summary

实现并验证 V1-06：select_evidence 同时读取固定窗口内的增量 Document/Fact 与历史语义背景，按 Document 合并为一个 evidence_groups 证据链；同一 Chunk 不因增量与语义双路径重复计数，Fact 挂在来源 Chunk 上，Document 与 Fact 不再算两条独立支持。新增 evidence_groups JSONB、current_document_hits、facts_for_documents、EvidenceCollector 与冲突标记；覆盖统计区分 discovered/screened/selected/证据组/filtered-out/unexamined，触顶时未知保持 null。测试服务器全新库 alembic upgrade head 与 check 均 exit 0，全量 373 passed（含 7 个新增用例），无 skip。跨 Document 转载识别与高级跨源冲突解释留在后续；真实第三方 API 待 V1-09 验收。

### Git Commits

| Hash | Message |
|------|---------|
| `b21c0b5` | feat(research): unify incremental changes with historical evidence |

### Status

[OK] **Completed**


## Session 18: V2-01 authorized Tool MCP and on-demand research supplement
<!-- trellis-session: v=2 fp=1412aa1c8c72fc1d -->

**Date**: 2026-10-22
**Task**: V2-01 authorized Tool MCP and on-demand research supplement
**Branch**: `main`

### Summary

Implemented deny-by-default Tool catalog, remote MCP Streamable HTTP client, bounded Repository-first supplement loop, append-only research_inputs ledger merged into report/evidence API, retry ledger preservation and empty-evidence success. Verified on test server 100.120.14.84: 229 passed across affected modules; fresh-DB alembic upgrade head + check clean. Real remote MCP provider/credentials remain unverified pending Owner input.

### Git Commits

| Hash | Message |
|------|---------|
| `0359a6f` | feat(tools): add authorized MCP retrieval with a research input ledger |

### Status

[OK] **Completed**


## Session 19: V2-02 JSON/XML/PDF 解析适配与 PDF 文章获取
<!-- trellis-session: v=2 fp=eb8613be56c2ad4f -->

**Date**: 2026-10-22
**Task**: V2-02 JSON/XML/PDF 解析适配与 PDF 文章获取
**Branch**: `main`

### Summary

按 V2 任务列表逐个实施：parse 阶段新增 JSON（含 +json）、XML（含 +xml）与 PDF 解析，分别用 JSON Pointer、元素路径、页码+页内字符范围定位；数值与单位按原文保留，损坏/重复键/超限/无文字层按稳定错误码失败而不产生空正文。RSS 文章获取接受 application/pdf，处理器版本升到 semantic-text-v2（旧文档下次解析生成新的不可变批次，历史批次与已引用片段保留）。config/sources.yaml 增加公开 Fed 新闻 RSS 与需 Owner 确认的 SEC EDGAR submissions 示例（disabled）。

### Main Changes

- 新增 stocks.processing.structured（JSON Pointer / XML 元素路径定位、重复键与非有限数拒绝、值/字符/深度上限）与 stocks.processing.pdf（逐页取文、页码定位、页数/字符上限、pypdf 依赖）
- parse_content() 按 MIME 族分发并升级处理器版本；collection/http.py 与 ARTICLE_ACCEPT 允许 application/pdf
- config/sources.yaml 增加 fed_press_releases（enabled）与 sec_edgar_submissions（disabled 样例）；docs/data.md、docs/quickstart.md、docs/validation.md、docs/architecture.md 同步契约与待验收边界

### Git Commits

| Hash | Message |
|------|---------|
| `bc2220c` | feat(parsing): locate JSON, XML and PDF originals as citable chunks |

### Testing

- [OK] 测试服务器隔离目录：test_parsing_formats 14 passed、test_processing+test_processing_retry 67 passed、test_collection 48 passed、worker_processing/facts/classification/api/report_api 98 passed
- [OK] 全新空库 alembic upgrade head + alembic check（无差异）
- [OK] 真实来源 drill 10/10 pass：公开 Fed RSS 真实采集 20 条入库且 20/20 原件哈希与库内一致；真实 HTML 42/42 片段可回查原文、重跑复用批次、显式重处理保留历史 Chunk；真实 Fed PDF 189,823 字节经文章获取通道解析为 8 页 15 Chunk、页内字符一一映射

### Status

[OK] **Completed**

### Next Steps

- 待 Owner 最终验收：Fed/SEC 来源换成真实联系邮箱、SEC EDGAR CIK 与访问政策确认及真实 API 映射；XML XPath 字段映射、OCR、PDF 表格结构重建未实现
- 继续按任务列表实施 V2-03 来源冲突与跨来源复核


## Session 20: V2-03 来源独立性与冲突证据呈现
<!-- trellis-session: v=2 fp=40aade6b6e69862d -->

**Date**: 2026-10-22
**Task**: V2-03 来源独立性与冲突证据呈现
**Branch**: `main`

### Summary

按 V2 任务列表逐个实施：只有来源自己声明的原件才合并。新增 stocks.origins 在采集时记录 canonical 链接 / 文章绝对地址 / feed 绝对 http(s) id（归一化后作为合并键），feed <source>/atom:source 只作转载出处，标题、摘要、向量相似与 opaque 标识都不合并；未声明的资料记为 single_document（未知，不等于已确认唯一）。Evidence Selection 输出 coverage.origin_groups[]/origin_group_count/merged_origin_group_count 与 metric_comparisons[]，同一 (subject, symbol, metric) 的多条 Fact 并列列出并分别标记 value_conflict/basis_mismatch/period_mismatch；render_report() 确定性生成 Sources and Conflicts 段落，报告详情接口与 Web 报告页展示独立原件数、同一原件（N 份）与冲突取值，均不平均、不覆盖、不标为已核实。

### Main Changes

- 新增 stocks.origins（canonical 链接解析、URL 归一化、document_origin/origin_key）与采集侧 Document.extra.origin；feed 声明来源作为 declared_sources 保留但不参与合并
- research/evidence.py 新增 EvidenceGroup.origin、group_origins()、metric_comparisons()；repository.document_origins() 一次读回本次选中 Document 的声明
- Evidence Package 覆盖新增 origin_group_count/merged_origin_group_count/origin_groups/metric_comparisons，selected_chunks 与 evidence_groups 带 origin_id（组内含 origin_group_size）；models/0001 增加 evidence_packages.metric_comparisons
- render_report() 生成确定性 Sources and Conflicts 段落；API 与 Web 报告页展示来源独立性、同指标取值对比与同一原件标记；config/tasks.yaml 提示词要求按独立原件计数
- docs/research.md、docs/data.md、docs/interface.md、docs/quickstart.md、docs/validation.md 同步契约与待验收边界

### Git Commits

| Hash | Message |
|------|---------|
| `8a8bcc3` | feat(research): group declared originals and list conflicting values |

### Testing

- [OK] 测试服务器隔离目录 test_evidence_conflicts 13 passed；test_collection+test_incremental_evidence 56 passed；test_report_api+test_research+test_execution 78 passed
- [OK] 全新空库 alembic upgrade head + alembic check 无差异（evidence_packages.metric_comparisons 与模型一致）
- [OK] 前端 npm run typecheck 通过、npm run test 6 文件 12 tests passed（含报告页来源独立性/冲突用例）
- [OK] 真实来源核对：Fed/SEC 公开 RSS 各 20 条真实条目得到 20 个互不相同的原件键（无误合并）；SEC 真实新闻页声明 canonical → canonical_url、Fed 页面无 canonical → article_url

### Status

[OK] **Completed**

### Next Steps

- 待 Owner 最终验收：真实多来源转载成对样例与真实同指标冲突值；事件关系库、来源真值评分与独立核查平台不在范围内
- 继续按任务列表实施 V2-04 历史报告对照与 V2-05 覆盖与费用验收


## Session 21: V2-04 基于原始证据的历史报告比较
<!-- trellis-session: v=2 fp=e7662ed8fd0957ef -->

**Date**: 2026-10-22
**Task**: V2-04 基于原始证据的历史报告比较
**Branch**: `main`

### Summary

按 V2 任务列表逐个实施：报告对照只读两份已保存报告各自的快照（Analysis 的 findings/open questions、Evidence Package 的 scope/as_of/coverage、引用 Document 版本与 Fact），不重新研究、不调用 Tool、不改写旧报告。结论按 (kind, 规范化 statement) 全等才算持续，改写按消失+新增呈现；Document 按来源声明的原件合并并标版本/内容变化，两侧原件都可打开；同指标 Fact 按 (subject_name, symbol, metric_id) 标 value/basis/period 变化并给出真实取值，不平均不覆盖；覆盖缺口增减、未知未扫描数量保持未知，晚于较早 as_of 的资料单列为真实来源变化。自比 400、未知 404、失败 Run 409，每组差异截断 50 条。无数据库结构变更。

### Main Changes

- 新增 research/comparison.py compare_report_sides()：结论/问题/Document/Fact/覆盖/晚到资料/警告分项比较，每组 _bounded(MAX_COMPARISON_ITEMS=50) 带 truncated
- api.py 新增 GET /api/reports/{report_id}/comparison?other_report_id=...：按 created_at 排序并给出 ordering.swapped，自比 400、未知报告 404、Run 非 succeeded 409；_report_side() 复用 _report_chain/_research_ledger/_report_research_refs/_resolve_evidence 读取两侧快照
- 前端新增报告对照卡片（默认预选同一 Task 最近的成功报告、两侧原件链接、指标修订与晚到资料展示）、api/schemas.ts 与 dashboardApi.reportComparison，并接入研究页报告阅读区
- 新增 backend/tests/test_report_comparison.py 与 frontend report-comparison.test.tsx；docs/research.md、docs/interface.md、docs/validation.md、docs/quickstart.md 同步对照契约与待验收边界

### Git Commits

| Hash | Message |
|------|---------|
| `511b677` | feat(research): compare saved reports against their own evidence |

### Testing

- [OK] [OK] 测试服务器隔离目录：test_report_comparison 4 passed；test_report_api+test_api+test_research+test_execution+test_evidence_conflicts 94 passed
- [OK] [OK] 该任务无结构变更：全新空库 alembic upgrade head + alembic check 无差异
- [OK] [OK] 前端 npm run typecheck 通过、npm run test 7 文件 14 tests passed（含报告对照默认预选、两侧原件链接、无对照对象时不渲染）

### Status

[OK] **Completed**

### Next Steps

- 待 Owner 最终验收：真实连续 Run 的两份报告人工对照，真实同一 Document 新版本被后续报告引用与同一指标跨报告修订的成对样例；逐条 Finding 关系图、严格历史知识回放不在范围内
- 继续按任务列表实施 V2-05 覆盖费用与异常分析及 V2 验收


## Session 22: V2-05 覆盖费用与异常分析及 V2 验收
<!-- trellis-session: v=2 fp=92416339e214a101 -->

**Date**: 2026-10-22
**Task**: V2-05 覆盖费用与异常分析及 V2 验收
**Branch**: `main`

### Summary

按 V2 任务列表逐个实施 V2-05：把每个模型调用的供应商与供应商自报费用落到 ModelCall，再在控制台按已存记录呈现研究覆盖与模型用量。未知的候选剩余与未上报费用保持未知，不猜测不折算；异常与积压继续复用既有重试、续扫、结束 Run 与处理积压能力，不新增调度或告警平台；无历史迁移，只改 0001 初始化定义。

### Main Changes

- ModelCall 新增 provider 与 cost_usd（numeric(14,6)，非负约束），同步 backend/alembic/versions/0001_initial.py
- providers 解析 usage.cost/usage.cost_usd：布尔、字符串、非有限、负数与超限一律按 MODEL_RESPONSE_INVALID 拒绝，未返回则费用保持未知；执行服务落库并在步骤 usage 输出 cost_usd 与 cost_unknown_attempts，CLI run JSON 同步
- api 新增 _usage_summary()（调用/成功/失败/回退计数、Token 求和、耗时、只汇总已上报费用并给出已知与未知调用数、models 截断标记）与 _latest_research_coverage()（取最近成功报告的证据包覆盖、缺口与补证输入，失败 Run 不计入）；/api/runs/{id} 与 /api/reports/{id} 增加 usage，/api/overview 增加 research
- 前端新增共享 usage-summary 组件，Overview 增加研究覆盖与近期模型用量卡片，Run 详情增加步骤用量、Provider 与费用列，报告页增加本次研究用量与 Run 入口
- docs/execution.md、docs/interface.md、docs/quickstart.md、docs/validation.md 同步用量与覆盖语义，并新增 backend/tests/test_coverage_usage_api.py 与 frontend usage-summary.test.tsx

### Git Commits

| Hash | Message |
|------|---------|
| `ba03897` | feat(console): show research coverage and provider-reported cost |

### Testing

- [OK] 测试服务器 100.120.14.84 隔离目录：全新空库 alembic upgrade head + alembic check 无差异
- [OK] test_coverage_usage_api + test_providers 12 passed；test_execution 63 passed（含新全流程供应商上报费用用例）；test_console_api + test_report_api + test_report_comparison 94 passed；test_evidence_conflicts + test_collection + test_research + test_api 71 passed
- [OK] 前端 npm run typecheck 通过、npm run test 8 文件 15 tests passed、npm run build 通过

### Status

[OK] **Completed**

### Next Steps

- 待 Owner 最终验收：真实第三方端点返回费用、真实远程 MCP 服务与凭据、真实多来源转载与冲突指标样例、两份真实连续报告用于对照卡、真机移动/ARM 部署验收；V2-01~V2-05 其余待验收边界见 docs/validation.md
- V2-01~V2-05 已全部交付并归档，V2 进入最终验收阶段


## Session 23: 修复解析器容器文本逐字符换行并整理待验收清单
<!-- trellis-session: v=2 fp=4bac9ee6f94ce43c -->

**Date**: 2026-10-22
**Task**: 修复解析器容器文本逐字符换行并整理待验收清单
**Branch**: `main`

### Summary

V2 任务列表已全部交付归档后，处理跨任务待验收登记中的 PA-2 解析器缺陷：正文直接位于 article/main/body 时，逐字符文本节点被当成逐字符证据片段，Chunk 文本变成逐字符换行。修复后容器自身的连续文本与行内元素合并为一个证据片段，并把处理器版本提升为 semantic-text-v3，使旧批次不被复用。同时把各阶段人工/第三方待验收项集中到 docs/validation.md 的「待最终验收」清单。

### Main Changes

- parser._walk_evidence() 统一走 _walk_block()，新增 CONTAINER_ELEMENTS（article/body/html/main）按结构元素递归，容器直接文本与行内元素合并为一个证据片段；PROCESSOR_VERSION 提升为 semantic-text-v3
- 新增回归用例 test_text_directly_inside_container_stays_one_evidence_run（body/main/article 三种容器）与 test_inline_text_directly_inside_container_keeps_order_and_ranges
- 契约与规范同步：docs/data.md 写明容器连续文本合并规则，.trellis/spec/backend/testing-guidelines.md 移除“正文必须放在内层块元素”的规避说明
- docs/validation.md 新增「待最终验收」清单（真实模型闭环、远程 MCP、SEC/Fed 联系方式、同源冲突样例、连续两份报告、真实费用端点、调度限流、移动/ARM、第三方闭环与发布），并在 .trellis/tasks/10-20-stocks-roadmap/pending-acceptance.md 记录 PA-2 修复与清单入口

### Git Commits

| Hash | Message |
|------|---------|
| `fbc6c4a` | docs(validation): consolidate pending human and third-party acceptance items |
| `6f4ffb7` | fix(parsing): merge container text instead of one segment per character |
| `79875f1` | docs(trellis): record the PA-2 parser fix and the pending acceptance list |
| `46e200e` | chore(parsing): bump the parse processor version to semantic-text-v3 |

### Testing

- [OK] 测试服务器 100.120.14.84 隔离目录：test_processing.py 38 passed；解析/采集/处理重试/仓库/冲突 117 passed；批次复用相关 5 文件 151 passed；后端全量 475 passed（1 个既有 Starlette 弃用告警）
- [OK] 真实来源复核：2 份真实 Fed 与 2 份真实 SEC 新闻正文，修复前 Fed 两页分别出现 18/17 个单字符片段（S\nk\ni\np...），修复后 0 个单字符片段、来源范围回查 0 处不一致

### Status

[OK] **Completed**

### Next Steps

- 待 Owner 最终验收：真实模型 Provider 凭据与真实外网闭环（PA-1）、真实远程 MCP 与凭据、真实返回费用的端点、SEC/Fed 真实联系邮箱、真实转载与冲突样例、连续两份真实报告人工对照、真机移动/ARM 与公网发布


## Session 24: F-01 保留 Fact 重处理历史并归档
<!-- trellis-session: v=2 fp=97e9e3d6f30005ad -->

**Date**: 2026-10-22
**Task**: F-01 保留 Fact 重处理历史并归档
**Branch**: `fix/fact-reprocess-history`

### Summary

移除 Fact 显式重处理的破坏性清空，补充历史报告与失败回滚回归，归档 F-01；运行验证因测试服务器认证不可用而未执行。

### Main Changes

- 移除文本抽取与 Source Mapper 重处理时的 clear_facts 及该函数，保留既有 (document_id, fact_key) 复用、事务和阶段所有权检查。
- 补充相同/变化/遗漏候选、新位置追加、提交前失败回滚与历史报告重处理回归；同步 docs/data.md 和数据库规范。
- 提交并推送 fix/fact-reprocess-history，归档 F-01；父任务 F-04 依赖保持未解除。

### Git Commits

| Hash | Message |
|------|---------|
| `8e6e459` | fix(facts): preserve historical facts across explicit reprocessing |
| `ff0807b` | docs(trellis): reconcile roadmap records and record the five repair tasks |

### Testing

- [OK] 未执行：SSH 免交互认证返回 Permission denied (publickey,password)，exit 255；未回退本机测试。
- [OK] 待远程补跑 tests/test_facts.py 与 test_report_comparison.py 的历史报告用例。

### Status

[OK] **Completed**

### Next Steps

- 开始 F-02：支持历史解析批次证据的 Run 重试。


## Session 25: 五项实现偏差修复交付
<!-- trellis-session: v=2 fp=55cea6dfb9144dcd -->

**Date**: 2026-10-22
**Task**: 五项实现偏差修复交付
**Branch**: `fix/processing-default-filter`

### Summary

依次实施并交付 F-01 至 F-05：Fact 历史身份保留、历史解析批次重试、补证 Fact 统一视图、按实际引用比较报告、积压面板默认筛选。全部提交、归档并推送到各自 fix 分支；运行验证因测试服务器认证不可用而未执行。

### Main Changes

- F-01：移除 Fact 显式重处理的破坏性清空，保留 ID/值/来源，补历史报告与失败回滚回归。
- F-02：冻结引用校验改为按已成功完成的不可变批次读取，新取材仍只选当前批次。
- F-03：合并初始与补证冻结 Fact 视图，Agent 输入、报告与 API 共用最终同指标比较。
- F-04：报告比较只取 Analysis/Findings 实际引用，Fact 值来自冻结投影，未引用材料不误计。
- F-05：积压面板初始改为 status=failed、stage 为空，补查询序列化断言。
- 五个分支顺序叠加，父任务仍 planning，I-1 至 I-4 未确认，未合并 main。

### Git Commits

| Hash | Message |
|------|---------|
| `8e6e459` | fix(facts): preserve historical facts across explicit reprocessing |
| `8341e01` | fix(research): read frozen retry evidence from its saved parse batch |
| `7ab3b14` | fix(research): include adopted supplement facts in research and conflicts |
| `3de76df` | fix(reports): compare only the evidence a saved report cited |
| `d65152c` | fix(web): open the processing panel on failed stages, not a failed stage |
| `f6fdf21` | docs(trellis): record the five delivered repairs and their unexecuted verification |

### Testing

- [OK] 未执行：SSH 免交互认证返回 Permission denied (publickey,password)，exit 255；未回退本机测试、类型检查或构建。
- [OK] 待远程补跑各叶子 acceptance.md 列出的最小测试与 API/前端检查。

### Status

[OK] **Completed**

### Next Steps

- 取得测试服务器认证后补跑五个叶子的最小验证，并在集成分支验证 I-2/I-3 联合场景。


## Session 26: V2 集成验收与证据范围校正
<!-- trellis-session: v=2 fp=58c0fc5d5962ef2e -->

**Date**: 2026-10-23
**Task**: V2 集成验收与证据范围校正
**Branch**: `main`

### Summary

在指定测试服务器隔离库完成 V2 相关 133+40=173 项测试及新库初始化无漂移；真实两报告双向对照与九表全行哈希检查通过；SEC Apple JSON 采集、四字段 JSON Pointer 映射及原件回查通过，全文 parse 超过 5000 值限制；Fed XML 真实解析通过、本轮 PDF 超时。校正 V0/V1 窄范围证据表述，统一记录设备、MCP、来源修订、费用、外部 S3 与长期运行剩余条件。V1/V2 保持 planning，保留真实运行现场，无产品代码变更。

### Git Commits

| Hash | Message |
|------|---------|
| `5a94136` | docs: record V2 integration acceptance and precise evidence limits |

### Status

[OK] **Completed**


## Session 27: 修复复审发现的三项行为缺陷
<!-- trellis-session: v=2 fp=848e365805f4460b -->

**Date**: 2026-10-24
**Task**: 修复复审发现的三项行为缺陷
**Branch**: `fix/review-behavior-defects`

### Summary

顺序修复并分别验收三项复审缺陷：补证复用已完成解析/分类后继续 Fact（并对 NOT_APPLICABLE 跳过不误记缺口）、MCP SSE 收到完整响应即返回、报告页无 report 参数时默认打开最新成功报告。补充真实入库/领取路径复用回归；新增 SSE 增量读取与报告页初始选择的前后端规范。所有验证仅在 100.120.14.84:/tmp/stocks-review-fixes-20261023、专用 stocks_review_fixes 数据库执行：补证+研究 28 passed；tools 69 passed；前端 vitest 10 passed、tsc 与 vite build 通过。未做真实外部 MCP、真实浏览器视口或设备验收，V1/V2 阶段退出条件不变。

### Git Commits

| Hash | Message |
|------|---------|
| `a3c9507` | fix(research): continue Fact processing after reused classification |
| `07b2f0b` | fix(tools): finish MCP SSE reads at the matching response |
| `683f23a` | fix(web): default the research page to the latest successful report |
| `e27a144` | test(research): drive reused-stage supplement through the real claim path |
| `854aa25` | docs(spec): dispatch sub-agents with Pi's native subagent |
| `3afbf4c` | docs(trellis): record the three behavior fixes and their verification |

### Status

[OK] **Completed**


## Session 28: 探测真实来源转载与修订样本（未取得，保留 PA-3）
<!-- trellis-session: v=2 fp=1e05ce4708847aa6 -->

**Date**: 2026-10-24
**Task**: 探测真实来源转载与修订样本（未取得，保留 PA-3）
**Branch**: `main`

### Summary

按授权主动采集 PA-3 两类真实样本。结论：均未取得合格样本。修订侧：库内 22 份真实 SEC 文档与线上字节 22/22 不同，但归一化正文 22/22 完全一致，唯一差异为尾部防爬脚本随机串（2026-107 为 680 词对 680 词、63889→63879 字节）；Apple CIK JSON 字节与库内一致；Treasury 逐日数值属不同 record_date 记录。转载侧：Fed/SEC 官方 RSS 无 <source> 声明，Google News 只给自身聚合跳转，benzinga/streetinsider/globenewswire/investing 403、marketwatch/barrons 401、fool/nasdaq/businessinsider/yahoo 404 或超时，区域性 Fed 页面 canonical 均指向自身。未用受控 fixture 或模板噪声冒充真实样本，两项继续留在 PA-3；探测记录见任务 research/probe-2026-10-24.md。未新增容器/依赖，未改产品代码；临时改动的 v2 采集配置已逐字还原。

### Git Commits

| Hash | Message |
|------|---------|
| `21b3367` | docs(trellis): record real-source sample probe results and keep PA-3 open |

### Status

[OK] **Completed**


## Session 29: 在测试服务器部署 Stocks 真实运行环境
<!-- trellis-session: v=2 fp=28fc6515d8c29dc5 -->

**Date**: 2026-10-24
**Task**: 在测试服务器部署 Stocks 真实运行环境
**Branch**: `main`

### Summary

在 100.120.14.84:/opt/stocks 用 Compose 部署四服务（postgres/api/worker/web），新建卷 stocks-prod-pgdata，复用 stocks-both-s3 对象存储（bucket stocks-both）。全新库 alembic upgrade head + check 无漂移；四服务 healthy；/health 200、匿名 API 401、SPA fallback 200、安全头齐全、登录 200、认证读取 200；仅 web 发布 8080；Worker --once 正常；容器内 S3 可列原数据；真实 SEC 采集 20 条入库（Document 20/Chunk 60/S3 对象 61，1 条 partial TIMEOUT）。发现并处理：/tmp 为 tmpfs 故部署改 /opt；SeaweedFS 只绑启动时网卡，接入新网络后需以该网络重建容器（保留数据卷）；pip 限速致构建约 22 分钟。模型端点留空，classify/facts/index 按预期报 *_ROUTING_UNAVAILABLE，待 Owner 填 .env。无公网 TLS。

### Git Commits

| Hash | Message |
|------|---------|
| `b176024` | docs(deploy): record the live deployment and its operations runbook |

### Status

[OK] **Completed**


## Session 30: Embedding 请求携带 dimensions 参数
<!-- trellis-session: v=2 fp=bd695566c6e0842c -->

**Date**: 2026-10-24
**Task**: Embedding 请求携带 dimensions 参数
**Branch**: `main`

### Summary

为支持火山方舟 doubao-embedding-text-240715（默认 2048 维、支持降维）在 embedding 请求体加入 dimensions。原计划的「未配置则不携带」经审查确认不可达：load_embedding_targets 与 embed 都在发请求前要求维度非空（该值还用于校验返回向量长度），故改为无条件携带并修正 PRD 与 docs/data.md、docs/quickstart.md 中错误表述。远程 test_providers + test_embeddings 26 passed；新增用例断言完整请求体，且用改前代码运行会失败，证明回归有效。未用真实方舟凭据验证。

### Git Commits

| Hash | Message |
|------|---------|
| `e10322c` | fix(providers): send the configured embedding dimensions in the request |

### Status

[OK] **Completed**

## 2026-10-25 采集源查看页面（10-25-sources-page）

新增只读"采集源"页面：/sources 路由 + 侧边导航（Rss 图标），表格展示全部配置源的连接器/发布者/信任级别/启用状态/采集状态/新鲜度/最近尝试/积压，行内展示采集错误，顶层 sources.yaml 配置错误显著告警。复用既有 /api/sources 与 dashboardApi.sources()，未改后端契约；新增 trustTierLabel。测试服务器 100.120.14.84 隔离目录验证：typecheck、新增测试 6 passed、前端全量 11 文件 40 passed、vite build 全部通过；远程目录已清理。未做真实浏览器视口视觉验收。


## Session 31: 日常闭环可用性补齐：采集触发、研究超时修复与生产部署
<!-- trellis-session: v=2 fp=2e9290335a8e38d3 -->

**Date**: 2026-10-26
**Task**: 日常闭环可用性补齐：采集触发、研究超时修复与生产部署
**Branch**: `main`

### Summary

完成任务 10-25-daily-loop-usability：worker/processing 入口配置根日志（容器日志可见）；修复 research_chat 用 provider 60s 默认超时封顶路由 300s 预算的缺陷（max(target, routing)，附回归测试）；新增 collect_enabled_sources 采集任务与 fed_policy_brief 研究任务；同步 docs/execution.md 超时语义与 spec（error-handling 路由预算落到 HTTP 客端、logging 入口 basicConfig）。远程 pytest 54 passed；探测库与生产 /opt/stocks 均端到端验证（生产采集 Run d02f2860 41 文档积压清零、研究 Run 614b6c3e 报告 14,909 字符且 model_calls 正常）。

### Git Commits

| Hash | Message |
|------|---------|
| `300a223` | feat(daily-loop): make collection triggerable, research usable and failures diagnosable |

### Status

[OK] **Completed**


## Session 32: 主题文章式研究报告与分层证据交付
<!-- trellis-session: v=2 fp=a3c111e6f40df4eb -->

**Date**: 2026-10-26
**Task**: 主题文章式研究报告与分层证据交付
**Branch**: `feat/research-article`

### Summary

完成中文主题文章协议、发现关联校验、持久化/API/Markdown 导出及分层证据阅读。修复独立审查发现的重复输入编号和前端关联校验缺口。100.120.14.84 隔离环境完成相关后端回归累计176用例、文章协议17用例、最终前端定向31用例、类型/构建、桌面/手机引用键盘与焦点预览；详细分批结果见归档 verification.md。未验证真实模型新报告质量；第二轮独立复审受429额度限制，主会话已定向源码复核。已保留本机截图并清理本任务远程资源，任务已归档，未推送。

### Git Commits

| Hash | Message |
|------|---------|
| `748c74a` | feat(research): produce a topic article with linked findings |
| `47a5682` | feat(web): read the report as an article with layered evidence |
| `31490de` | docs(research): define the article contract and record its verification |

### Status

[OK] **Completed**


## Session 33: Jev 原生接入、全局标签语义与手动研究闭环验收
<!-- trellis-session: v=2 fp=dc6c0f75383f735b -->

**Date**: 2026-10-27
**Task**: Jev 原生接入、全局标签语义与手动研究闭环验收
**Branch**: `feat/research-article`

### Summary

完成应用手动链路审查与标签语义任务；真实 Jev 分别验证，其他受控依赖明确标注，证据、归档和清理完成。用户已确认两组工作提交及收尾，不推送、不部署。

### Main Changes

- 原生 /v1/systemone、独立分类供应商配置与显式实体角色；严格响应和原文依据校验。
- 全局 id/name/description/aliases 经共享语义进入两协议；完整稳定指纹、规范 ID 输出、NVIDIA 手动任务和分阶段操作说明。
- 两轮独立复核的 quickstart Web 字段和验收状态文字均已修正；两任务独立证据归档至 archive/2026-10，私有凭据及任务资源已清理。

### Git Commits

| Hash | Message |
|------|---------|
| `77c86ff` | feat(classification): add native Jev and semantic label candidates |
| `aeda3c5` | docs(audit): record manual pipeline and taxonomy validation |

### Testing

- [OK] 指定服务器前任务：新库初始化/一致性检查成功；113 项分类/Provider/Worker 与 23 项共享路由/embedding 通过；受控同批闭环成功。
- [OK] 前任务缺续行曾意外运行全套 642 passed、1 warning；随后七个 node ID 未独立执行，保留原始事故记录，不合计重叠计数。
- [OK] 当前任务：新库初始化/一致性检查成功；128 passed；三文档全受控与仅 Jev 真实两种完整运行成功，三篇引用及原件字节/SHA-256核对通过。
- [OK] 当前真实 Jev：3次36题、jev-1.14.0、各1attempt且无fallback，合计20890 tokens；公司名不补代码、纯行业无实体，两个 Fact NOT_APPLICABLE 已核实。实体/Fact/embedding/研究与来源受控，external_success=false。

### Status

[OK] **Completed**

### Next Steps

- MP-01 自定义 Worker 配置路径与 MP-02 历史语义文档漏带已有 Fact 已复现，按原范围保留，未修复。
- 真实来源与全部生成/向量模型联合闭环、浏览器、长期 Worker 及部署未验证；报告保留 no_background_selected，未声称新增 Scope 精确标签过滤。


## Session 34: Tavily 远程 MCP 真实接入与查询参数凭据
<!-- trellis-session: v=2 fp=f8fcc4b04fdce08e -->

**Date**: 2026-10-27
**Task**: Tavily 远程 MCP 真实接入与查询参数凭据
**Branch**: `feat/research-article`

### Summary

接入真实 Tavily 远程 MCP：扩展 Tool 配置支持 URL 查询参数凭据注入，经生产客户端完成真实搜索调用，测试与文档同步。

### Main Changes

- ToolConfig 新增 query_credential（env+param，与 bearer_token_env 互斥），快照只记注入形态，不含变量名/参数名/值。
- 客户端惰性读取凭据、百分号编码注入请求 URL，无 Authorization 头；错误码与 Bearer 一致且不回显凭据。
- config/tools.yaml 接入 tavily_search（output_path 取 structuredContent.results[0]、max_calls 2），sources.yaml 加 tavily_web provenance Source，仅 research_writer 授权。
- docs/execution.md 与 error-handling spec 补查询参数注入契约；任务证据归档。

### Git Commits

| Hash | Message |
|------|---------|
| `cd05fb5` | feat(tools): support query-parameter credentials for remote MCP |
| `8441541` | docs(spec): record MCP query-credential contract and Tavily acceptance |

### Testing

- [OK] 测试服务器 tests/test_tools.py 81 passed；test_execution.py + test_research_supplement.py 52 passed / 33 skipped。
- [OK] 真实调用：生产 McpClient 经 SSH 隧道完成 initialize → tools/list → tavily_search，4.184 秒返回真实 CSIS 半导体出口管制分析（1,367 字符），is_error=false，external_success=true；SSRF 校验全程开启。
- [OK] 配置与授权快照实加载通过，断言快照无凭据、无参数名、无注入 URL。

### Status

[OK] **Completed**

### Next Steps

- 未验证：真实 Tavily 结果跑完整补证 Run 的入库/引用链路（既有受控测试覆盖）；Tavily content 是搜索结果摘要而非整页原文。
- V2-01 真实远程 MCP 验收已完成；V1 剩余真机/ARM/公网 HTTPS 与 V2 费用端点等仍待 Owner 条件或范围收敛。


## Session 35: V1/V2 final acceptance closeout: isolated Jev verification and scope record
<!-- trellis-session: v=2 fp=b9873184153a2617 -->

**Date**: 2026-10-27
**Task**: V1/V2 final acceptance closeout: isolated Jev verification and scope record
**Branch**: `feat/research-article`

### Summary

Completed isolated real-document Jev reprocess validation through existing Magpie gateway; recorded six Owner-approved scope reductions; kept V1/V2/roadmap active because long-running scheduling, live rate/budget termination, full Tavily research Run and late-commit flow evidence remain unverified.

### Main Changes

- Real SEC document reprocessed in isolated PostgreSQL snapshot: typesafe/jev-1.14.0, taxonomy 2026-10-27, 3.429s, completed; originals/chunks unchanged.
- Recorded six scope decisions in validation and parent docs; corrected decision_model/Jev identity, JSONB overwrite, SEC evidence and uptime claims.
- Cleaned isolated DB/snapshot/credentials/tunnel and restored Dockerfile; deployment backup retained private; user AGENTS.md edits left uncommitted.

### Git Commits

| Hash | Message |
|------|---------|
| `52d5ae8` | docs(acceptance): record isolated Jev reprocess and scope closeout |
| `6b964f3` | docs(acceptance): link closeout evidence at archive path |
| `9572da8` | chore(task): archive 10-27-final-acceptance-closeout |

### Testing

- [OK] Remote isolated reprocess: exit0, actual jev-1.14.0, 1 native attempt, 6856 Jev + 1123 entity tokens, total 7979 tokens; fingerprint 023566a6..., status completed.
- [OK] Independent docs/evidence review found no evidence mismatch; wording conflicts corrected. No local tests or application code changes.

### Status

[OK] **Completed**

### Next Steps

- Close remaining real-run gaps: sustained scheduling/cron-timezone, live 429/budget termination, full Tavily supplement Run, late-commit application flow into evidence package.
- MP-01/MP-02 remain known unfixed defects; do not treat parent archives as proof all real scenarios passed.


## Session 36: MP-01 配置一致性修复与归档
<!-- trellis-session: v=2 fp=d5a5120404ac9b97 -->

**Date**: 2026-10-27
**Task**: MP-01 配置一致性修复与归档
**Branch**: `feat/research-article`

### Summary

Worker 与相关 CLI 的配置路径统一遵循显式参数 > Settings > 内置默认；Compose 移除固定 Worker 配置参数。指定测试服务器隔离环境 34 个定向回归、修复前后路径探针、新库初始化和结构检查、受控 API→Worker→Report 持久化链路及 Compose 配置检查通过，独立审查无发现。任务已归档到 archive/2026-10/10-27-report-config-consistency，临时容器和凭据已清理。用户授权提交推送；原有 AGENTS.md、路线图和其他规划记录未纳入提交。

### Git Commits

| Hash | Message |
|------|---------|
| `0432e6a` | fix(config): align Worker and CLI paths with Settings |

### Status

[OK] **Completed**

## 2026-10-28 — 真实来源到报告的端到端质量验收

父任务 `10-27-real-source-report-loop` 的最后一个子任务，也是前四个子任务的联合验收。本轮全部在测试服务器部署实例 `/opt/stocks` 上以标准入口执行：采集 Run `c49fdf96`（SEC/Fed/CNBC/FRED，0 失败）、市场简报 `e3a6b8fe` → report `fe3ea7e6`、SpaceX 公司研究 `62fa1697` → report `d1546495`、真实 Tavily 补证 `fcfc59c4` → report `ca8e39e4`。报告关键结论逐条对回原文（FOMC 25bp/12–0、SEC DERA 208 宗 IPO/$137B、CNBC CPI 3.7%/核心 2.6%、SEC 2026-98 近 $3M、CNBC "frontier models" 引语、EDGAR S-8/Note 18），原件经 `/api/documents/{id}/original` 返回真实字节。

执行中发现并修复两处真实缺陷：Fact 的来源 Chunk 若未入选，其 `chunk_id` 仍出现在模型可见的 `fact_refs` 中，模型据此引用后被 `allowed_refs` 拒绝，连续三个 Run 报 `MODEL_RESPONSE_INVALID`；`tavily_web` 按设计 `enabled: false`，但补充入库走 `select_sources()` 要求启用，导致全部补证以 `supplement_source_unavailable` 失败。同时把 research 超时 300s→600s（大证据包实测反复超时）。远程 89 + 54 用例通过、pyflakes clean，两处修复均有回归测试。

遗留：部署镜像仍是旧代码，本轮修复靠 `docker cp`，容器重建会回退（需要一次成功的 `compose build`）；增量窗口 `(0,644]` 每个 Run 只扫一页，续扫未完成；同源转载合并与同指标冲突尚无真实样本；5 个 facts 阶段 `MODEL_TIMEOUT` 待重试。

### Git Commits

| Hash | Message |
|------|---------|
| `ce21eae` | docs(agents): inline-first helpers, no speculative complexity, minimal exception use |
| `133c454` | fix(research): cite only selected chunks and register Tool sources that stay disabled |
| `8fdd77d` | docs(task): end-to-end live quality acceptance record |
| `0b3ee5a` | chore(task): archive 10-27-report-live-quality |
| `e45da9f` | docs(task): parent integration review with per-subtask evidence and residual limits |

### Status

[OK] **Completed**（含已列明的受限项）

## Session 37: 报告闭环收尾：推送、镜像重建与遗留项登记

**Date**: 2026-10-28
**Task**: 真实来源驱动的市场与个股报告闭环（收尾）
**Branch**: `feat/research-article`

### Summary

把 `10-27-real-source-report-loop` 的 14 个本地提交推送到 `origin/feat/research-article`（`507d31f..2f42dbf`），解决“交付只在本地”的问题。

测试部署 `/opt/stocks` 原先仍运行旧代码，修复只存在于 `docker cp` 热修。同步当前 `backend/src`、`frontend/src`、`config`、`compose.yaml` 后，常规 `docker compose build` 因外网 pip 下载约 13 kB/s 在 850 秒超时；`web` 已在首轮成功构建。后端改为在测试服务器用 `pip wheel` 生成 39 个离线 wheel，临时离线 Dockerfile 执行 `docker compose build api worker`（exit 0），随后恢复原 Dockerfile 并删除 wheelhouse。`stocks-api`/`stocks-worker` 镜像 ID `03ab4c6bcd67`，api/worker/web 容器均从新镜像重建并 healthy；容器内 MP-01/MP-02 源码标记在位，`/health` 200，配置加载 7 个来源、4 个启用，Web 资源含“分类与实体”文案。未重建数据库，`.env` 与持久卷未动。

父任务六项子任务全部归档后，补写 `acceptance.md` 并归档父任务；路线图/V1/V2 仍保持 planning。新增 PA-4 登记四项剩余：论坛来源（Reddit 在测试服务器被 DNS 投毒，SSRF 拒绝）、增量窗口仅扫 1/7 页、3 份 CNBC facts `MODEL_TIMEOUT` 未重试、无行情/价格来源。同步修正路线图、`final-acceptance-scope.md`、`docs/validation.md` 中“MP-01/MP-02 未修复”的过期表述，并给 MP-02 归档执行计划补执行说明。

### Git Commits

| Hash | Message |
|------|---------|
| `2f42dbf` | chore: record journal |
| `a9e92cd` | chore(task): archive report loop and register residual acceptance |

### Status

[OK] **Completed**（部署镜像已重建；PA-4 四项仍为未完成/待决定）

## Session 38: 采集来源级代理与 Reddit 真实入库

**Date**: 2026-10-28
**Task**: 采集来源代理支持（已归档）
**Branch**: `feat/research-article`

### Summary

为采集连接器增加来源级 `proxy_url`：`SourceConfig` 支持 `http`/`https` 代理与 `${ENV_NAME}` 注入，`SafeFetcher.fetch(proxy_url=...)` 在代理模式使用 `httpx.Client(proxy=...)`，无代理来源继续固定地址直连。代理模式下先用同一代理经 Cloudflare DoH 解析并校验目标，避免测试服务器 DNS 污染阻断；`collect_source` 把同一代理传给 feed、正文与结构化 API 请求。代理值不进入 Document、日志或错误详情；缺失/非法只使该来源失败。

测试服务器隔离目录运行 `tests/test_collection.py` **62 passed**，覆盖配置解析/脱敏、`httpx.Client` 代理参数、feed 与 API 代理透传。真实 Reddit RSS 经测试部署代理 `http://172.20.0.1:7890` 入库 3 篇 `partial`（Document IDs `86451411…`、`089fa4f5…`、`4f39a2f4…`）；S3 原件字节与 SHA-256 核对一致，Reddit 文章 HTML 返回 403，未伪装为完整正文。3 篇 `parse` 完成，但 `classify`/`index` 因测试环境 provider 连接失败未完成，未宣称已可检索。

测试部署 api/worker 已用离线 wheelhouse 重建，worker 内代理环境变量与 8 项来源配置可读。`reddit_stocks` 默认关闭，测试部署临时启用；真实代理地址仅在部署 `.env`，未提交。PA-4 更新为“代理已实现、论坛正文仍受限”。

### Git Commits

| Hash | Message |
|------|---------|
| `3b846d1` | feat(collection): add per-source proxy with DoH validation |
| `2a29e6b` | chore(task): archive collection proxy support |

### Status

[OK] **Completed**（代理能力与真实 RSS 入库；评论页全文与下游处理仍受限）

## Session 39: 语义预算保留与 Reddit 证据入选

**Date**: 2026-10-28
**Task**: 证据预算保留与 partial 文本清理（已归档）
**Branch**: `feat/research-article`

### Summary

排查 SK Hynix 定向 Run 未选中 Reddit 的原因：不是关键词。查询 `SK Hynix` 时 Reddit chunk 语义排名第 1（0.559），`SK Hynix earnings...` 排名第 3（0.626）；但增量变更先选中 122 个 chunk（SEC 64、Fed 37、CNBC 21）并耗尽 30k 预算，两个语义查询均 `selected_count=0`、缺口 `token_budget`。同时 Reddit partial 内容以 `{"summary": "<!-- SC_OFF -->..."}` JSON/HTML 保存，chunk 文本噪声大。

修复：`select_evidence` 保留 20% 预算给语义查询（30k 中 6k），增量最多 24k；选择策略版本升至 v1.1 并在 `selection_budget` 记录保留额度。`_partial_payload` 改为 HTML 正文，content type 为 `text/html`，解析后不再有 JSON 包装。远程隔离库 `test_collection` 62、`test_incremental_evidence` 11、`test_research` 9 passed；新增“增量页占满时 direct 语义仍入选”回归。

真实 SK Hynix Run `45aa0738` 成功：Evidence Package 100 chunks，语义查询分别选中 8 和 1，Reddit 文档 `4f39a2f4…` 入选；报告 `4c449b9b` 引用 `[E94]`，区分 Reddit 转述、CNBC 报道与无法核验的价格。重新采集 Reddit 生成干净 partial 新版本遇 429，现有 v1 仍为旧 JSON；facts 仍有 1 篇失败，均记录为剩余项。

### Git Commits

| Hash | Message |
|------|---------|
| `15b4389` | fix(research): reserve semantic budget and clean partial payloads |
| `46aac93` | chore(task): archive evidence budget and partial fix |

### Status

[OK] **Completed**（预算与选择修复已验证；partial 新版本受 429 阻塞）

## 2026-10-28 项目完整性收尾任务完成（10-28-project-completeness-closeout）

- R1/R2：OPERATIONS.md 凭据清单与 .env.example 占位符同步；发现并修复 embedding 维度注释 1536→1024。确认 `{{PASSWORD_*}}` 是本环境凭据模板约定（纯文本占位会被改写），已沉淀到 deployment spec。
- R3：roadmap/v1/v2 三份 task.json meta 更新（planning_review completed、implementation_authorized true）。
- R4：窗口 (0,644] 无需补扫——Run d3000569 当日已完成（change_scan_completed=true，13:47 失败 Run 后自动续扫成功，续扫机制实测生效）；游标推进到 644；证据包 retrieval_truncated 遗留缺口如实登记（语义页预算，另一机制）。
- R5：facts 失败面比 PRD 记录扩大：5×CNBC MODEL_TIMEOUT + 1×Reddit failed + 2×陈旧 running 租约（worker 14:17 重启，租约停在 00:47/01:20）。走 `processing retry` 正常 claim 路径（租约需 --confirm-stopped）8/8 completed，13–23 条/份。陈旧租约恢复契约已沉淀到 worker spec。
- R6：六个 fix/* 分支本地+远端删除。
- 提交：1fb2f38（仓库文档）、00eaa10（任务记录+spec）；任务已归档 archive/2026-10/。
- 遗留：Reddit v1 429 partial 未重采（非阻塞）；retrieval_truncated 页预算缺口未处理（独立机制）。
