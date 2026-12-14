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
