# Baseline Evidence Summary — fed_policy_brief（阶段 A）

对比用途：阶段 B 改 prompt 后复跑时，确认证据包相同（evidence package 内容一致即满足"同证据、只差 prompt"）。注意 Evidence Selection 每次运行会重新执行，**无法用 package id 复用**；应对比下方各统计口径是否一致（selected_count、来源清单、各来源 chunk 数、引用分布）。

## Run 信息

- Task id：`fed_policy_brief`
- Run id：`92a8aae6-1969-44b7-a73f-8e50339fcf32`
- 状态：succeeded（2026-10-28T20:03:28Z 创建 → 20:09:10Z 完成，约 5 分 42 秒）
- Report id：`5584aa72-6c54-48b8-8530-79691d728ada`
- Analysis id：`8f5428fd-b3e5-4c6a-81ea-9eac1830effe`
- Evidence Package id：`a1a6ecb5-68d3-4cf6-99ab-6115eb73851a`（selection_policy_version v1.1）
- as_of（研究时点）：2026-10-28T20:03:32.802601+00:00

## Evidence Selection 配置（任务侧，两阶段应相同）

- 3 个检索 query（均为 direct role），limit_per_query=8，max_tokens=30000
  1. Federal Reserve monetary policy decisions and statements（8 结果 → 选 5）
  2. Federal Reserve inflation and interest rate outlook（8 结果 → 选 3）
  3. US financial regulation and market structure developments（8 结果 → 选 0）

## 证据包总量

| 指标 | 值 |
| --- | --- |
| selected_count | 108 |
| candidates_screened | 122 |
| candidates_discovered | （空，未记录） |
| unexamined_count | （空，未记录） |
| retrieval_truncated | true |
| coverage.gaps | retrieval_truncated, token_budget |
| selection_budget.estimated_selected_tokens | 26009（incremental 24000 / semantic reserve 6000） |

## 选中 108 个 chunk 的来源分布

| source_id | chunk 数 |
| --- | --- |
| sec_press_releases | 64 |
| fed_press_releases | 35 |
| cnbc_markets | 7 |
| tavily_web | 2 |

- 涉及 38 篇不同文档；全部 108 条 role=direct，其中 100 条 new_information、8 条 historical_context
- evidence_groups：44 组（sec 20 / fed 17 / cnbc 6 / tavily 1）
- metric_comparisons：1 组（联邦基金利率目标区间的多次发布值并列，facts 取自 fed 声明文档）
- 选中 chunk 的 published_at 范围：2026-09-11 ~ 2026-10-28
- **重要**：新增来源 fred_dff / fred_unrate / fred_pcepi / yahoo_aapl_daily / yahoo_skhynix_daily 的结构化 Fact **未进入本证据包**（selected_chunks 全部来自上述 4 个文本来源；change_scan 因 change_page_limit=100 在 watermark 100 处截断，completed=false）。仓库中相应 Fact 存在（FRED 3 个序列与 Yahoo 2 个行情源各有 1–2 条）。阶段 B 若 change_scan 推进程度不同，包内容可能不同，对比时需以实际统计为准。

## Research 输出与引用

- findings 26 条；sections 7 段；open_questions 9 条
- evidence_refs 总数 62，涉及 25 篇不同文档

引用来源分布：

| source_id | 引用次数 | 涉及文档数 |
| --- | --- | --- |
| sec_press_releases | 45 | 15 |
| fed_press_releases | 11 | 7 |
| cnbc_markets | 3 | 1 |
| tavily_web | 3 | 2 |

## 模型调用

| 步骤 | 尝试 | 结果 | 模型 | tokens |
| --- | --- | --- | --- | --- |
| research | 1 | failed（MODEL_RESPONSE_INVALID：响应不匹配 schema） | chat（reported 为空） | — |
| research | 2 | succeeded | deepseek-v4.1-flash | 19,902 |
| research | 3 | succeeded | deepseek-v4.1-flash | 19,727 |
| research | 4 | succeeded（最终输出） | deepseek-v4.1-flash | 899,184 |

阶段 B 复跑时模型不可控（可能不同模型/重试次数），属于预期差异；对比只需关注"同证据、只差 prompt"——证据包统计口径一致即可。
