# 项目完整性收尾：文档同步与增量续扫验证

## 背景

2026-10-28 项目体检（主会话）确认：22 个交付子任务与 F-01~F-05 修复均已归档，无结构性遗漏；剩余差距集中在两类——少数文档未跟上最近功能，以及已登记但未执行的运营级验证（PA-3 / PA-4）。本任务收拢其中**无外部依赖、无需 Owner 新决策**的四项。行情/价格来源接入、PA-3 长期调度验收不在本任务内。

## 要求

- R1：`deploy/OPERATIONS.md` 与真实来源配置同步：补 `FRED_API_KEY`（`fred_cpiaucsl` 已启用且依赖）、`COLLECTION_PROXY_URL`（`reddit_stocks` 代理）、`CLASSIFICATION_API_BASE_URL` / `CLASSIFICATION_API_KEY` / `CLASSIFICATION_MODEL_NAME`（Jev 分类必需）；修正"唯一一步是填 chat/embedding 端点"的过期表述，不复制 docs/quickstart.md 的完整契约，只补部署时的凭据清单与指向。
- R2：`.env.example` 的 `POSTGRES_PASSWORD` / `DATABASE_URL` 模板占位符改为自解释占位（两行同一 `{{PASSWORD_*}}` token 并附生成说明，见 AC-2），不提交真实值。
- R3：路线图父任务 `task.json` meta 更新陈旧标记：`planning_review: pending`、`implementation_authorized: false` 反映 2026-10-27/28 收尾现状，不改动 PRD 正文的历史记录。
- R4：测试服务器连续执行采集/研究 Run，补扫增量窗口 `(0, 644]` 至 `change_scan_completed=true`，核对后续证据包与报告不再以 `retrieval_truncated` 标记截断（或如实记录仍存在的缺口）。
- R5：重试 3 份 CNBC 文档的 facts 阶段（此前 `MODEL_TIMEOUT`），确认状态与抽取结果；Reddit v1 partial 重采集若遇 429 则如实登记，不阻塞。
- R6：删除已合并进 `feat/research-article` 的六个 `fix/*` 本地分支及远端同名分支。

## 排除项

- 行情/价格来源接入（等待 Owner 确定首批数据范围，含 SourceMapper 数组扩展）。
- PA-3 长期调度 / cron / 时区验收；429/预算耗尽终止仅在本轮 Run 过程中顺带观察，不作为本任务验收项。
- main 合并决策、README/领域文档修改、任何数据库结构变更。

## 验收条件

- [x] AC-1（R1）：OPERATIONS.md 凭据清单与 `config/sources.yaml`、`.env.example` 当前状态一致，不出现未启用来源的必填项。
- [x] AC-2（R2/R3）：`.env.example` 密码占位符两行使用同一自解释 token 并附生成说明，`{{PASSWORD_*}}` 为本环境凭据模板约定（纯文本占位会被环境改写），embedding 维度注释与 `VECTOR_DIMENSIONS=1024` 一致；路线图 meta 不再含过期标记。
- [x] AC-3（R4）：测试服务器存在 `change_scan_completed=true` 的 Run 记录，对应证据包/报告覆盖状态有据可查；未扫完则记录具体剩余页与原因。
- [x] AC-4（R5）：CNBC 文档 facts 状态非 `MODEL_TIMEOUT`（成功或明确的新失败原因），结果记录进本任务 notes。
- [x] AC-5（R6）：`git branch` 与 `git branch -r` 不再列出六个 `fix/*` 分支。
- [x] AC-6：所有验证仅在测试服务器 `100.120.14.84` 隔离目录执行，本机不运行 pytest/数据库/Docker；结果与限制如实记录，不把未跑项写成通过。
