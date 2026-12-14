# Stocks 开发规范建议稿

Owner 已确认下方正文，主会话已原样写入 `.knit/standards/development.md`。依据、差异和验证记录保留在任务目录。

```markdown
---
title: 开发规范
stages: [implement, review]
---

## 后端写入与执行

- 常规采集和研究补证都通过 `stocks.repository.ingest_document()` 写入原件。同一 `(source_id, dedupe_key)` 下复用原始字节哈希相同的版本，首次见到的内容保存为新版本。改动入库或重处理时，核对旧报告仍能按保存的 Document 和 Chunk ID 读取原证据，缺失时明确标出缺口。
- FastAPI 和 CLI 触发 Task 时复用 `stocks.execution.service` 入队，重复触发返回已有的活跃 Run。由 Worker 领取并执行。改动触发或重试路径时，检查请求进程没有直接运行步骤，两个 Worker 不能同时领到同一个 Run。
- 采集、模型和工具失败沿用相应模块的错误类型。控制台保留稳定的错误码和安全消息，过滤异常堆栈、凭据、Provider 地址、来源 URL 查询参数及外部响应正文。Worker 的诊断堆栈留在进程日志中。

## 控制台与 API

- 除 `/health` 和登录外，路由统一经过 `owner_access_control`，包括原件下载。私有写请求校验 `X-CSRF-Token`。改动会话或权限时，核对未登录返回 401、已登录但缺少有效令牌的写请求返回 403。
- 控制台 JSON 请求走 `apiRequest`，由它为写请求附加内存中的 CSRF 令牌，并用 Zod 校验成功响应。改响应字段时，同步核对 FastAPI 返回值、`frontend/src/api/schemas.ts` 和使用该字段的页面。结构不符应报告 `API_RESPONSE_INVALID`，不能当作空数据展示。
- 报告 Markdown 通过 `renderMarkdown` 解析并用 DOMPurify 清洗后再插入页面。审查新增渲染入口时，检查脚本、事件属性和危险链接无法执行。

## 验证与审查

- 在测试服务器的任务目录中，后端从 `backend/` 用 `python -m pytest` 指定 `tests/` 下的文件或用例。前端从 `frontend/` 用 `npm run test --` 指定受影响模块旁的 `.test.ts` 或 `.test.tsx` 文件。`npm run build` 已包含类型检查。
- pytest 数据库夹具读取 `TEST_DATABASE_URL`，Alembic 读取 `DATABASE_URL`。分别确认指向本任务隔离库，部分夹具会在用例前后删除表内数据。缺少测试库而跳过的用例按未验证报告。改表时核对 `models.py` 和 `0001_initial.py`，在全新 pgvector 库依次执行 `alembic upgrade head`、`alembic check`。
- 验证 Compose 时为任务单独设置项目名、`POSTGRES_VOLUME_NAME` 和空闲的 `WEB_PORT`，将 `WEB_BIND_ADDRESS` 设为 `127.0.0.1`。按 `docs/quickstart.md` 启动后，从 Web 同源入口检查 `/`、`/health` 和受影响的实际操作。清理前核对容器、卷和目录归属，只移除本次创建的资源。
```

## 逐条依据

条目与上方正文顺序一致。链接指向仓库中的实现、配置或已有断言。实际执行的检查见文末。

| 条目 | 实现依据 | 可核对的行为 |
| --- | --- | --- |
| 原件与引用 | [采集](../../../backend/src/stocks/collection/service.py#L259)和[研究补证](../../../backend/src/stocks/research/supplement.py#L946)均调用 [ingest_document](../../../backend/src/stocks/repository.py#L155) | [相同内容复用](../../../backend/tests/test_repository.py#L84)、[重处理保留旧片段](../../../backend/tests/test_processing.py#L833)、[旧报告仍引用旧版本](../../../backend/tests/test_report_api.py#L455)、[证据缺失显式返回](../../../backend/tests/test_report_api.py#L684) |
| Task 与 Worker | [API 触发](../../../backend/src/stocks/api.py#L1253)、[CLI 触发](../../../backend/src/stocks/execution/__main__.py#L151)、[入队服务](../../../backend/src/stocks/execution/service.py#L155)、[Worker 领取](../../../backend/src/stocks/worker.py#L143) | [重复触发复用](../../../backend/tests/test_console_api.py#L1042)、[CLI 只入队](../../../backend/tests/test_execution.py#L3305)、[并发领取互斥](../../../backend/tests/test_scheduler.py#L696) |
| 安全错误 | [采集错误与 URL 处理](../../../backend/src/stocks/collection/errors.py#L7)、[ModelError](../../../backend/src/stocks/providers.py#L155)、[ToolError](../../../backend/src/stocks/tools/errors.py#L6)、[API 错误过滤](../../../backend/src/stocks/api.py#L3382)、[Worker 日志边界](../../../backend/src/stocks/worker.py#L58) | [模型配置失败](../../../backend/tests/test_console_api.py#L1075)断言响应保留错误码，省略环境变量名与内部地址 |
| Owner 会话 | [公开路径](../../../backend/src/stocks/api.py#L107)、[统一中间件](../../../backend/src/stocks/api.py#L187)、[客户端内存会话](../../../frontend/src/auth/session-store.ts#L21) | [匿名访问和 CSRF 拒绝](../../../backend/tests/test_console_api.py#L407)、[前端附加令牌与清除过期会话](../../../frontend/src/api/client.test.ts#L19) |
| JSON 契约 | [dashboardApi](../../../frontend/src/api/dashboard.ts#L34) 传入 [Zod schema](../../../frontend/src/api/schemas.ts)，[apiRequest](../../../frontend/src/api/client.ts#L81) 统一校验 | [报告响应测试](../../../frontend/src/api/report-analysis.test.ts#L82)覆盖无效关联和客户端错误码 |
| Markdown | [文章组件](../../../frontend/src/features/research/research-article.tsx#L21)调用 [renderMarkdown](../../../frontend/src/lib/markdown.ts#L6) | [清洗用例](../../../frontend/src/lib/markdown.test.ts#L14)和[页面渲染用例](../../../frontend/src/features/research/research-page.test.tsx#L684)覆盖脚本、事件属性与链接 |
| 定向检查 | [后端 pytest 配置](../../../backend/pyproject.toml)、[前端 scripts](../../../frontend/package.json)、[Vitest 环境](../../../frontend/vitest.config.ts) | `test` 使用 `vitest run`，`build` 先执行 `typecheck` 再执行 `vite build`。前端用例与模块放在一起，后端集中在 `backend/tests/` |
| 测试库与建表 | [测试库夹具](../../../backend/tests/test_repository.py#L49)、[Alembic 元数据](../../../backend/alembic/env.py#L10)、[初始化定义](../../../backend/alembic/versions/0001_initial.py#L19) | 夹具未配置时跳过，配置后在用例前后删数据。[启动说明](../../../docs/quickstart.md#L12)给出新库初始化与模型比对顺序 |
| 运行隔离 | [Compose](../../../compose.yaml#L61) 显式指定卷名和 Web 端口。[Nginx](../../../deploy/nginx.conf#L20) 转发健康检查和 API | 默认卷名 `stocks-pgdata` 不随项目名改变。[部署说明](../../../deploy/OPERATIONS.md#L3)记录同机已有部署。`/health` 只返回进程状态，业务验收还需走实际路径 |

## 当前差异与验证状态

- 根目录 `AGENTS.md` 已删除失效的 Trellis 路径、旧 Agent 目录和过时的前端说明，合并重复规则，并指向 Knit 工作流和正式规范。远程测试限制继续对所有 Agent 生效。
- `docs/quickstart.md` 中的报告展示说明写成了纯文本。当前报告正文实际经过 Markdown 解析和 HTML 清洗，建议稿按实现和用例描述。`docs/architecture.md` 列出但 `frontend/package.json` 未声明的 UI 库不列为必用依赖。

## 实测记录

`knit standards list` 列出 `.knit/standards/development.md`，标题为「开发规范」，适用环节为 `implement, review`，无警告。项目检查均在 `100.120.14.84` 的独立目录执行，Compose 项目为 `stocks-standards-fbkr5b7j`。

- 正式规范与上方代码块逐字一致，包含 9 条规则。根目录指南的 9 个链接和本稿的 43 个依据链接均有对应文件，带行号的引用在文件范围内。
- `frontend/` 下执行 `npm ci --ignore-scripts --no-fund --no-audit`、`npm run test -- src/api/client.test.ts src/lib/markdown.test.ts` 和 `npm run build`。2 个文件共 9 个用例通过，类型检查和 Vite 构建通过。
- `docker compose up -d --wait --wait-timeout 35 postgres` 使用独立卷，新库的 public schema 初始表数为 0。核对 `DATABASE_URL` 和 `TEST_DATABASE_URL` 均指向本任务的 `postgres/stocks`。在本次源码的 `backend/` 中运行 `alembic upgrade head` 到 `0001`，`alembic check` 未发现差异。
- `python -m pytest -q -rs -p no:cacheprovider tests/test_console_api.py::test_public_login_cookie_and_private_routes_fail_closed` 通过 1 项，无跳过。Starlette 对 TestClient 使用 httpx 给出 1 条弃用警告。
- `docker compose up --no-build --pull never -d --wait --wait-timeout 50 api web` 后三个服务均为 healthy。通过 Web 回环端口验证 `/` 与本次构建的首页一致，`/health` 返回 200。匿名请求文档列表返回 401，登录后返回 200 和空列表。缺少 CSRF 令牌时退出返回 403，携带令牌时返回 200，退出后文档列表再次返回 401。
- `docker compose build api web` 拉取 `nginx:1.27-alpine` 元数据超时，独立虚拟环境安装完整后端依赖也超时。使用服务器已有的 API 和 Web 镜像，通过临时 Compose 配置只读挂载本次后端源码、单独安装的 pytest、前端构建产物和 Nginx 配置。已核对 Python 从挂载目录导入 `stocks`。从头构建镜像和完整安装后端依赖未验证通过。
- 核对资源归属后执行 `docker compose down --volumes --timeout 10`，确认本次容器、网络和卷已移除。任务隔离目录和临时凭据已清理。
