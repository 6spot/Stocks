# 市场监测与连续研究的参考资料

2026-12-14 阅读公开源码和供应商文档，供讨论首版范围使用。未运行第三方代码，未使用账户、调用行情接口或消耗模型额度。供应商示例只能说明接口设计，实际可用标的、权限和数据时效要在接入时核对。

## ai-berkshire 中可借鉴的做法

以下内容按 [xbtlin/ai-berkshire 的提交 b8559f2](https://github.com/xbtlin/ai-berkshire/tree/b8559f21c56ab9f1262025a0d18f351bad740bb3) 摘录。各项研究指引和脚本有各自的入口。把它们连成持续监测流程是给 Stocks 的建议。

| 参考实现 | 源码中的做法 | 对 Stocks 的启发 |
| --- | --- | --- |
| [stock_screener.py](https://github.com/xbtlin/ai-berkshire/blob/b8559f21c56ab9f1262025a0d18f351bad740bb3/tools/stock_screener.py#L294-L314) | 扫描关注标的，分别检查价格动量与价值条件，再给出分级 | 让程序算出同一时段的价格、成交与基准差异，供人或 Agent 决定要查什么。固定分数不承担研究判断 |
| [news-pulse](https://github.com/xbtlin/ai-berkshire/blob/b8559f21c56ab9f1262025a0d18f351bad740bb3/skills/news-pulse.md#L154-L206) | 对齐事件时间线，列出候选解释、支持证据、反证、置信度与持续性，再决定是否重审判断 | 分开回答“为什么现在波动”和“这会改变原有判断吗”。观察公司事件、监管政策、行业同业、市场情绪，不要求四个 Agent 并行 |
| [industry-research](https://github.com/xbtlin/ai-berkshire/blob/b8559f21c56ab9f1262025a0d18f351bad740bb3/skills/industry-research.md#L27-L51) | 把产业链拆成环节，给每个假设找验证方法和已发生的事件 | 例如云厂商资本开支上调，接着核对订单、交付和收入兑现情况。板块涨跌只能回答行情问题 |
| [thesis-tracker](https://github.com/xbtlin/ai-berkshire/blob/b8559f21c56ab9f1262025a0d18f351bad740bb3/skills/thesis-tracker.md#L57-L78) | 写下可核实的核心假设、验证手段和需要重审的条件 | 一次研究留下少量值得跟进的问题。即使价格没有异动，新的公告也可能要求复核原判断 |
| [thesis-drift](https://github.com/xbtlin/ai-berkshire/blob/b8559f21c56ab9f1262025a0d18f351bad740bb3/skills/thesis-drift.md#L54-L116) | 按维度对齐新旧证据，区分经营事实、价格或估值变化和措辞变化 | 报告换个说法不构成新的市场事实。允许对同一事实改判，说明重新解读的理由 |
| [financial-data](https://github.com/xbtlin/ai-berkshire/blob/b8559f21c56ab9f1262025a0d18f351bad740bb3/skills/financial-data.md#L116-L145) | 关键数字回到原始文件，检查披露时间、财务口径、币种、复权方式 | 对照收益时注明交易时段和基准。金十快讯可帮助定位事件，影响判断的公告、财报及政策尽量核对原件 |

## 长桥 OpenAPI 和 SDK

按 [开发者文档 2b89f69](https://github.com/longbridge/developers/tree/2b89f690c4afeefe288f669b2ab66c5e3cada5a5) 和 [Python SDK 0b7973d](https://github.com/longbridge/openapi/blob/0b7973d365f1c2b8655e9c9903ba14331f610b2b/python/pysrc/longbridge/openapi.pyi) 记录。

- [基础行情与权限](https://github.com/longbridge/developers/blob/2b89f690c4afeefe288f669b2ab66c5e3cada5a5/docs/zh-CN/docs/quote/overview.mdx#L145-L156) 写明开通 OpenAPI 后有美股基础实时报价，权限独立于 App、PC、Web。不能由此推定已覆盖全美市场每笔成交。SDK 提供 `quote`、`subscribe` 和 `quote_package_details`。
- [行情常见问题](https://github.com/longbridge/developers/blob/2b89f690c4afeefe288f669b2ab66c5e3cada5a5/docs/zh-CN/docs/qa/quote.mdx#L8-L82) 列出了美股、ETF、纳斯达克综合指数 `.IXIC.US` 和道琼斯指数 `.DJI.US`。订阅额度按标的计算。此版文档给出的请求限制为每秒最多 10 次，并发最多 5。该表未列标普 500 和 VIX，不能据此承诺两者的实时覆盖。用 ETF 辅助比较时须标明实际品种。
- [当日资金流向](https://github.com/longbridge/developers/blob/2b89f690c4afeefe288f669b2ab66c5e3cada5a5/docs/zh-CN/docs/quote/analytics/capital_flow_intraday.mdx) 的 `capital_flow` 返回含时间戳的净流入序列。[当日资金分布](https://github.com/longbridge/developers/blob/2b89f690c4afeefe288f669b2ab66c5e3cada5a5/docs/zh-CN/docs/quote/analytics/capital_distribution.mdx#L232-L240) 的 `capital_distribution` 分大、中、小单给出 `capital_in` 和 `capital_out`。两页均举了 TSLA、AAPL、NVDA 的例子。[CLI 权限表](https://github.com/longbridge/developers/blob/2b89f690c4afeefe288f669b2ab66c5e3cada5a5/quote-permissions.yaml#L200-L201) 将 `capital` 列为基础权限。SDK 实际账户权限、时段、币种和成交覆盖待核实。
- 使用时区分成交额、供应商口径的净流入和交易者身份。大单净流入无法证明机构加仓。做跨日比较前，先确认是否有同口径历史查询。若只有当日数据且需要看多日趋势，可为关注标的留收盘快照和时间、来源、口径。断档保留缺口。

### 美股异动与行业排名

- [Python SDK 实现](https://github.com/longbridge/openapi/blob/0b7973d365f1c2b8655e9c9903ba14331f610b2b/python/src/market/context.rs#L103-L134) 提供 `MarketContext.top_movers`、`rank_categories` 和 `rank_list`。[接口说明](https://github.com/longbridge/openapi/blob/0b7973d365f1c2b8655e9c9903ba14331f610b2b/python/pysrc/longbridge/openapi.pyi#L19309-L19352) 的异动市场示例包含 `US`。可以先查询榜单分类，再按返回的类别键取榜。
- [返回字段](https://github.com/longbridge/openapi/blob/0b7973d365f1c2b8655e9c9903ba14331f610b2b/python/pysrc/longbridge/openapi.pyi#L19487-L19606) 包括异动时间、标的和供应商的异动说明。榜单示例为美股热度，个股条目有所属行业，响应有延迟标志 `bmp`。异动说明用作调查线索，归因仍需核实。
- 实际账户能获取的美股榜单类别、行业排名覆盖、免费额度和时效尚未验证。仅有热门个股样本时，不能据此计算全市场行业排名。若比较选定的行业 ETF，应注明样本、时间窗口和比较口径。

## 金十数据 MCP

Owner 指定的免费渠道为[金十数据智能开放平台](https://mcp.jin10.com/app/)。以下按[接入指南](https://mcp.jin10.com/app/doc.html) 的 2026-11-27 版本摘录，版本依据为页面响应的 Last-Modified，查阅日期为 2026-12-14。

- 登录并激活 Token。官方首页示例使用 HTTP 地址 `https://mcp.jin10.com/mcp` 与 Bearer 认证。
- `list_flash`、`search_flash` 用于发现快讯和查事件时间。示例返回条目 ID、时间、正文及原链接。`list_news`、`search_news`、`get_news` 可查资讯和解读，保留观点归属。
- `get_quote`、`get_kline` 可查指定品种报价与分钟 K 线，示例品种是现货黄金。指南未列完整美股和指数清单，也未说明调用额度。按免费接入规划，尚未核实账户请求限制、历史覆盖及与现有 MCP 客户端的协议兼容性。

## 现有 MCP 客户端与接入边界

按仓库 `ccd277f4ed45` 阅读代码、配置和测试，未发起真实 MCP 调用。

- `backend/src/stocks/tools/client.py` 中的 `McpClient` 对外调用远程 Streamable HTTP 服务，要求协商到 `2025-11-25`。支持初始化、获取授权工具清单和调用。清单按本地授权的远程工具名过滤。Stocks 当前没有面向其他客户端的 MCP 服务端入口。
- `backend/src/stocks/tools/config.py` 定义端点、凭据引用、参数约束、调用预算、字段路径映射与可选输出校验。`config/tools.yaml` 启用了 `tavily_search`，`config/tasks.yaml` 中的 `research_writer` 获准使用它。`backend/tests/test_tools.py` 覆盖协议交互、参数校验、结果映射、授权和预算。
- `backend/src/stocks/research/supplement.py` 的 `_normalized_content` 与 `_materialize_result` 按单篇材料处理结果，要求标题、网址和可用正文。当前 Tavily 配置取 `structuredContent.results[0]`。路径映射可以选值或组合字段，不能替代多条快讯的逐条处理和行情时序的口径校验。
- `backend/src/stocks/collection/config.py` 中的采集连接器只接受 `rss` 和 `http_api`。监测程序直接复用 MCP、金十真实协议和返回封装、长桥 SDK 接入仍需后续实现或验证。

### 发现与执行之间的差异

| 仓库位置（相对 `backend/src/stocks/`） | 核对结果 | 对接入的影响 |
| --- | --- | --- |
| `tools/client.py` 的 `initialize`、`_validate_discovered_tool` 和 `list_tools` | 只接受 `2025-11-25`。远端输入定义通过对象和 JSON 边界检查后被丢弃，清单只返回获准项和本地参数 | 既有发现成功无法证明远端约束能用于调用。`backend/tests/test_tools.py` 有返回其他版本时拒绝的用例 |
| `tools/config.py` 的 `SCHEMA_KEYWORDS`、`ToolConfig` 和 `ToolBudgets` | 本地输入对象要求 `additionalProperties: false`。允许 `anyOf`，不接受 `default`、`$schema`、`format`、`pattern` 或 `oneOf`。来源和输入必填。每工具默认 1 次、16,000 Token，请求和响应上限分别为 100,000 和 1,000,000 字节 | 直接把远端定义当本地配置会误拒工具。默认预算已存在，服务级来源继承待实现 |
| `tools/client.py` 的 `_map_result` 和 `research/supplement.py` 的 `_materialize_result` | 未指定映射时返回整包结果。现有取材消费单篇材料，缺正文时记录缺口。`config/sources.yaml` 中 `tavily_web` 可登记来源且不开启采集 | 字段名 `content` 和结果所在的路径都无法证明取到了原文 |
| `execution/service.py` 的 `_model_snapshot`、`_live_tool_authorization` 和 `_supplement_rounds` | 入队和执行都依赖 `agent.tools`，进入多轮补证前核对一次授权。快照含来源、参数、映射摘要和预算 | 仅改 Web 授权会遗漏没有静态名单的研究 Agent。需覆盖连续调用之间撤权的情形 |

### MCP 兼容性依据与实测范围

- [MCP 2025-11-25 初始化与版本协商](https://modelcontextprotocol.io/specification/2025-11-25/basic/lifecycle#version-negotiation)允许服务端在不支持请求版本时返回其他版本。客户端仅能继续使用自己支持的版本。[传输约定](https://modelcontextprotocol.io/specification/2025-11-25/basic/transports#protocol-version-header)要求协商后的请求携带约定版本。
- [MCP 2025-11-25 基础规范](https://modelcontextprotocol.io/specification/2025-11-25/basic)及[工具定义](https://modelcontextprotocol.io/specification/2025-11-25/server/tools)要求支持 JSON Schema 2020-12，省略 `$schema` 时默认采用该方言。[JSON Schema 2020-12 校验规范](https://json-schema.org/draft/2020-12/json-schema-validation)将 `default` 列为注解，区分 `format` 的注解与断言语义。
- [Tavily 官方 npm 包 0.2.22](https://registry.npmjs.org/tavily-mcp/-/tavily-mcp-0.2.22.tgz) 的 `gitHead` 为 `d9284253d9c9137d13e0fffc12c5e57c277f5d9b`。核对 npm 完整性摘要后只读 `package/build/index.js` 第 101–196、508–509 行。此版本使用 stdio，搜索说明为摘要和来源链接，另有提取正文工具。`tavily_search` 要求 `query`，未声明 `additionalProperties`，以下摘录省略参数说明。

```json
{"max_results": {"type": "number", "default": 5, "minimum": 5, "maximum": 20}}
```

仓库 `config/tools.yaml` 将该参数限制为 1 至 5 的整数。针对这份样本，显式传 5 同时满足两侧，传 1 或 6 各违反一侧。该例可验证约束交集，不能据此改写托管服务配置。

**仓库中已有的 Tavily 实测。** Git 提交 `cc10122650ee3f9d6e0b423ae91177781c8be1d5` 的 `.trellis/tasks/archive/2026-10/10-27-v2-real-mcp-tavily/` 记录了 2026-10-27 的接入结果。以下区分当时不同请求与本次待测内容。

- `research/probe-live.md` 记录一次初始化返回 `2025-03-26`、无会话标识、采用 SSE，清单包含 `tavily_search` 和 `tavily_extract` 等五项。该次搜索以 `max_results=3` 成功。记录未列出这次初始化的请求版本，不能据此判定服务只支持旧版本。这个搜索参数也说明本地版样本的最小值不能直接套到托管端。
- 同目录 `design.md` 另记服务接受客户端提出的 `2025-11-25`。当时客户端严格检查该版本。`verification/README.md` 和 `verification/live-tavily-call.json` 记录带查询参数认证的客户端成功初始化、列举及调用搜索，取到了映射后的首条结果。验收采用特定网络转发条件，未留存完整线上 Schema，也未验证实际正文入库及报告引用。不能据此判断当前端点或免密钥方式的可用性。

| 渠道 | 已有依据 | 仍需取得的证据 |
| --- | --- | --- |
| 金十官方 HTTP 服务 | 公开接入指南与工具示例，见上文 | 实际协商版本、分页、线上参数和结果封装均未验证 |
| Tavily 托管 HTTP 服务 | 上述历史实测采用密钥。npm 包 README 第 55–58 行另列免密钥入口 `https://mcp.tavily.com/mcp` | 当前协商版本、认证条件、线上完整定义和参数边界仍需复测。另核对搜索与读取正文各自的权限及实际返回 |

本次未使用两家服务的账户凭据，也未验证 Tavily 免密钥入口。后续在已配置且有权使用的环境中，先按服务记录 `initialize` 的请求和返回版本、初始化通知、`tools/list` 分页是否完整、代表性输入和可选输出定义差异。发现阶段不发业务请求，不记录令牌、会话值或含凭据的地址。缺凭据、网络失败和版本不兼容分别报告。实际内容质量和可引用性留在获准取材时另验。

## Jev 用于调查前的判断

2026-12-14 阅读 TypeSafe 文档，三个页面均返回版本标识 `dpl_3mZAX4dk4CbiFpWGxDGcKiF3EFCZ`。未调用线上模型。

- [System One](https://docs.typesafe.ai/concepts/system-one.md) 接收上下文和有明确类型的问题。概率校准是对一组结果的统计，不能保证单次判断。 [Choice](https://docs.typesafe.ai/primitives/choice.md) 从给定选项中选择，附选项概率与置信度。 [Noul](https://docs.typesafe.ai/primitives/noul.md) 返回某个是非问题答案为真的概率，使用方根据误判代价决定如何处理。回答“是否值得核查”的概率不能解释成报道为真或股价上涨的概率。
- 仓库 `ccd277f4ed45` 中，`backend/src/stocks/providers.py` 的 ModelClient.typesafe_decision 支持按 state 和 questions 发起独立请求。现有 `backend/src/stocks/decision.py` 的 _classify_jev 用于文档分类，成功后仍会调用实体提取模型。`config/models.yaml` 的 classification_entities 默认走 research。`backend/tests/test_classification_jev.py` 的 test_native_request_probability_threshold_and_explicit_entity_merge 断言这两个请求依次发出。
- 若选用 Jev，可复用底层调用能力并单独配置监测问题和决策边界。现有分类依赖固定词表和实体提取，其 should_extract 询问是否提取事实，与是否启动市场调查的目标不同。实盘误报、漏报与成本尚未验证。

## 恐慌情绪与波动率

按 2026-12-14 查阅的 [Cboe VIX 说明](https://www.cboe.com/tradable-products/vix/) 和 [FRED VIXCLS](https://fred.stlouisfed.org/series/VIXCLS) 摘录。Cboe 将 VIX 定义为从标普 500 指数期权价格推导的近期预期波动率。FRED 将 VIXCLS 的频率标为 `Daily, Close`，可用于收盘后对比，无法据此报告盘中变化。可结合相同时段的指数走势、行业参与范围和成交情况评估风险偏好。若盘中数据不可得，展示最近可用时点并说明缺口。
