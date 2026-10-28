# 补充研究数据来源：EDGAR 申报、行情、FRED 序列、公司 Newsroom

## 背景

对测试服务器近期报告的诊断显示，研究产出"看起来没料"的一部分根因是来源配置：报告反复出现"数字来自媒体转述、未提供公司财报原文""未配置市场行情来源，股价无法独立验证"等覆盖缺口。本任务补齐 4 类数据来源，把报告从"媒体转述汇编"升级为"一手证据 + 可核对数值"。

来源推荐与优先级在 2026-10-28 会话中与 Owner 确认：EDGAR 申报 > 行情 > FRED 序列 > Newsroom。

## 交付物

在 `config/sources.yaml` 新增 4 类来源，全部复用现有 connector（`http_api` / `rss`），无代码改动（若接入中发现 connector 能力缺口，停下来说明，不擅自扩展 connector）：

1. **SEC EDGAR 公司申报**（最高优先）
   - 对象：重点跟踪公司的 10-Q/8-K/S-1 等申报，从 EDGAR 公司申报接口取数（如 `data.sec.gov/submissions/CIK<id>.json`，sources.yaml 已有 disabled 示例可参考；注意 EDGAR 要求的 User-Agent 标识）。
   - 效果：公司财务数字从"媒体转述"升级为申报原文。

2. **行情报价 API**
   - 对象：重点公司日线收盘价与成交量。**2026-10-29 测试服务器实测：Stooq CSV 接口被 JS 验证码拦截（返回 noscript 挑战页），不可用；改用 Yahoo Finance chart API（`query1.finance.yahoo.com/v8/finance/chart/<symbol>?interval=1d&range=1d`，无需密钥，实测 AAPL/MSFT/NVDA/000660.KS 均返回有效 JSON）。**
   - 接入：`http_api` connector + numeric mapper（`unit` 必填，符合 data.md 的 mapper 契约）。
   - 效果：报告中的股价表述从“报道所述”变成可核对数值事实。

3. **FRED 增加序列**
   - 对象：联邦基金利率（DFF，日频）、失业率（UNRATE，月频）、PCE 物价指数（PCEPI，月频）；复用现有 `fred_cpiaucsl` 的配置模式与 `${FRED_API_KEY}` 凭据。**2026-10-29 实测三个序列均可从测试服务器拉取（DFF 3.88 / UNRATE 4.2 / PCEPI 131.579）；响应无 series_id 字段，metric_id 由配置声明。**
   - 效果：宏观章节有结构化数值支撑。

4. **公司官方 Newsroom/IR feed**
   - 对象：SK hynix Newsroom RSS（`https://news.skhynix.com/feed/`，实测 302→`/en/feed/` 200，10 items）；SpaceX 无公开 RSS/Newsroom feed（实测 404），按 PRD 边界跳过并记录。
   - 接入：现有 `rss` connector。

## 验收标准

1. `config/sources.yaml` 新增来源条目，凭据只通过环境变量引用（`.env.example` 同步补充占位），仓库中无真实密钥。
2. 测试服务器验证：每个新来源至少完成一次真实采集，Document 入库成功；声明了 mapper 的来源（行情、FRED）Fact 正确入库且 unit 非空；RSS 来源完成解析与分类。
3. 触发一次包含新来源的研究任务，新报告的证据包能引用新来源材料，相关覆盖缺口（行情缺失、财报原文缺失）不再出现或明显收窄。
4. `config/sources.yaml` 与归属文档（docs/data.md 如需）保持一致；不修改其他无关来源。

## 边界与不做的事

- 不改 connector 代码、Repository、采集流程；只做配置级接入。
- 不迁移、不回填历史数据；新来源从接入后的增量采集开始。
- SpaceX 无官方 RSS 之类的接不进项，明确记录原因，不硬凑。
- 与 `10-28-research-article-narrative` 任务相互独立，无执行顺序依赖。
