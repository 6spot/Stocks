# 叙事化 Prompt 重跑：证据包统计

- Run: `27f21109-549a-4793-8136-db9e1338c779`
- Evidence Package: `9e0d38c5-fe6d-415b-83f7-7a5191a15551`
- `as_of`: 2026-10-28T20:21:34.589335+00:00
- Selection policy: v1.1
- 导出时间: 2026-10-29（postgres `evidence_packages` 直查）

## 选择预算与规模

| 指标 | 本次（叙事化重跑） | 基线（92a8aae6…） |
| --- | --- | --- |
| selected_count | 100 | 108 |
| candidates_screened | 107 | 122 |
| 独立 origin_groups | 36 | 44 |
| evidence_groups（chunk 组） | 36 | 44 |
| 检索截断 | true | true |
| coverage.gaps | `retrieval_truncated`, `token_budget` | `retrieval_truncated`, `token_budget` |
| 预计已选 tokens | 26015 | ≈26009 |
| published_at 范围 | 2026-09-11 → 2026-10-28 | 2026-09-11 → 2026-10-28 |

## 来源分布（按选中 chunk 数）

| 来源 | 本次 | 基线 |
| --- | --- | --- |
| cnbc_markets | 56 | 7 |
| fed_press_releases | 37 | 35 |
| sec_press_releases | 4 | 64 |
| tavily_web | 3 | 2 |
| 其他（fact-only 来源） | 0 | 0 |

同一来源集合，配比逐次重选不同：本次以 CNBC 为主（56），基线以 SEC 为主（64）。这会改变文章素材重心（本次更偏市场叙事，基线更偏 SEC 提案细节），属于 Evidence Selection 每次运行独立执行的行为，与 prompt 无关。

## 证据角色与文档

- evidence_role: new_information 92 / historical_context 8（基线 100 / 8）
- 涉及 Document: 30 个（基线 38 个）
- chunk kinds: 75 个 parsed+indexed、13 个 ingested+parsed+indexed、8 个空 kinds（fact-only）、2 个 classified+fact_extracted、2 个 indexed

## change_scan

- `completed=false`，`raw_changes_scanned=100`，`after_watermark=200`（窗口 `change_watermark_start=0` → `change_watermark_end=1454`）
- 与基线相同：水位 100 处截断（本次后移至 200），只影响增量候选发现，不影响直接检索主路径

## metric_comparisons

- 1 组：联邦基金利率目标区间（同一指标多来源并列），含 9 月加息 25bp 至 3-3/4%–4%、10 月维持等 facts，note 明确 "Values are listed as published; nothing is averaged or marked verified."
- 与基线的 1 组同类

## 结构化 Analysis 统计（新 prompt 输出）

- 标题: 美联储9月加息、10月按兵不动与2026年秋季美国金融监管：政策、预期与市场情绪的证据综述
- sections: 7（6 个主题章 + 1 个"未覆盖的内容与证据边界"章）
- findings: 21（fact 16 / source_opinion 5 / model_inference 0）
- 每个 finding 至少被 1 个 section 使用: 是（无未关联 findings）
- 顶层 evidence_refs: 48
- open_questions: 8
- 章节正文合计 5409 字符（约 772 字符/章）

## 结论

新证据包与基线同为"检索截断 + token 预算受限"下的同规模选择（100 vs 108 chunks，36 vs 36/44 组），但来源配比差异大（CNBC 56 vs 7，SEC 4 vs 64）。两份报告的对比只能在"同任务、同 prompt 之外的流程、同量级证据"意义上成立，素材侧重差异归因于 Evidence Selection 逐次重选，不归因于 prompt 变化。
