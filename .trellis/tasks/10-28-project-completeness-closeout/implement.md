# 项目完整性收尾 — 实施记录（2026-10-28）

## 执行概要

| 项 | 结果 |
| --- | --- |
| R1 OPERATIONS.md 凭据清单 | ✅ 已改（本地 diff 核对） |
| R2 .env.example 占位符 | ✅ 已改（含 embedding 维度注释 1536→1024 新发现） |
| R3 父任务 meta 陈旧标记 | ✅ 三份 task.json 已更新并读回验证 |
| R4 增量窗口补扫 (0,644] | ✅ 已由当日 Run `d3000569` 完成，无需再触发 |
| R5 CNBC facts 重试 | ✅ 范围扩大为 8 份（5 份 MODEL_TIMEOUT 失败 + 2 份陈旧 running 租约 + 1 份 Reddit 失败），全部 completed |
| R6 六个 fix/* 分支清理 | ✅ 本地 + 远端均已删除 |
| AC-6 验证环境 | ✅ 本机零运行时验证；R4/R5 全部经 `ssh root@100.120.14.84` 在 stocks-prod DB 只读/按 CLI 契约操作 |

## R1 — deploy/OPERATIONS.md

- 标题「填模型端点（你要做的唯一一步）」→「填凭据（模型与已启用来源）」，开头指回
  `.env.example` 完整清单，不复制 quickstart 契约。
- 新增分类必需段（`CLASSIFICATION_API_BASE_URL/KEY/MODEL_NAME`，缺失时
  `DECISION_ROUTING_UNAVAILABLE`）与已启用来源凭据段（`FRED_API_KEY`、
  `COLLECTION_PROXY_URL` 留空说明）。
- 尾部已知事项「模型端点与凭据：待你填写」→ 已配置现状说明。

## R2 — .env.example

- 新发现并修复：embedding 维度注释 `1536` → `1024`（`VECTOR_DIMENSIONS`）。
- 密码占位符：**`{{PASSWORD_*}}` 是本环境凭据模板约定，纯文本占位会被环境改写**
  （实测三次写入均被转换），故收敛为：新增生成说明注释 + 两行统一同一 token
  `{{PASSWORD_stocks_pg}}`。PRD AC-2 已同步修订。

## R3 — 父任务 meta

`task.py set-meta` 更新三个父任务（roadmap/v1/v2 均为同一陈旧组合，非仅 roadmap）：
`planning_review: completed`、`implementation_authorized: true`。PRD 正文历史记录未动。

## R4 — 增量窗口 (0, 644]

查询 stocks-prod DB（`docker exec stocks-postgres-1 psql`）确认：

- Run `d3000569-491e-48ef-b2f7-20b8cf56d223`（`market_intelligence_brief`）：
  `change_scan_completed=true`，`change_scan_progress.status="scanned"`，扫描窗口
  `(0, 644]`，扫过 44 条原始变更 / 51 份文档，`after_watermark=644`；13:47 的
  MODEL_RESPONSE_INVALID 失败 Run 后由新 Run 自动续扫成功——**续扫机制实测生效**。
- `research_cursors.watermark=644`（13:59:53 推进），游标后新增 9 份文档全部来自
  Reddit run，无 CNBC 遗漏；未再触发新 Run。
- 遗留缺口（如实登记）：证据包 `coverage.gaps` 仍含 `retrieval_truncated`（语义检索
  页预算截断，属另一机制，非增量扫描缺口）；Reddit v1 429 文档未纳入该窗口扫描。

## R5 — facts 重试（范围较 PRD 扩大）

现状核对（`processing status`）显示失败面已从 PRD 记录的 3 份扩大：

- 6 份 `failed`（5 份 CNBC `MODEL_TIMEOUT` 3/3 + 1 份 Reddit SK Hynix）；
- 2 份 `running` 但 attempts=0、owner_token 时间为 00:47/01:20，而 worker 容器 14:17
  才重启——确认为陈旧租约（CLI 契约：Worker 永不自行接管，需 `--confirm-stopped`）。

处置（全部走 `python -m stocks.processing retry` 正常 claim 路径）：

```bash
# 6 份 failed → pending
retry --document-id <5×CNBC + 1×Reddit> --stage facts
# 2 份陈旧 running → --confirm-stopped 释放后 pending
retry --document-id <2×running> --stage facts --confirm-stopped
# 8 份统一 --execute
retry --document-id <8 份> --stage facts --execute
```

结果：**8/8 completed**，facts 抽取 13–23 条/份（DB facts 表复核），均 1 次尝试通过
（1 份显示 attempts=3 为旧尝试累计）。`MODEL_TIMEOUT` 确认为模型瞬时不可用。
Reddit v1 partial（429）重采集：13:24 与 14:18 两轮各 3 份仍 partial，按 PRD 如实登记
非阻塞，未重采。

## R6 — 分支清理

六个 fix/* 分支（fact-reprocess-history, processing-default-filter,
report-cited-comparison, retry-historical-parse, review-behavior-defects,
supplement-fact-inputs）本地 `-d` + 远端 `push origin --delete`；
`git branch` / `git branch -r` 复核无残留（AC-5）。

## 未完成 / 受限

- 证据包 `retrieval_truncated` 缺口仍在（语义页预算，非本任务范围）。
- Reddit v1 429 partial 仍未重采（等待限流窗口，非阻塞）。
- R4 未重新触发 Run（窗口已完成，重跑只会推进游标到 644 之后的增量）。
