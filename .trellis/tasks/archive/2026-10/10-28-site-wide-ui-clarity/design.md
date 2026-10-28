# 技术设计：全站界面清晰化

依据：`prd.md`（第一原则与三批交付物）。设计输入：`apple-design`、`emil-design-eng` 技能（2026-10-28 已读）与 `.trellis/spec/frontend/component-guidelines.md`（动画/面板/响应式规则，已读）。

## 1. 设计语言：从技能到本项目参数

### 1.1 动效基线（emil-design-eng 决策框架 + 项目规范）

按"先问该不该动，再问怎么动"逐项裁决，频率决定投入：

| 交互 | 频率 | 决策 |
| --- | --- | --- |
| 报告页点 [E*] 开证据面板 | 偶尔（阅读中） | 标准动画：180–240ms ease-out，overlay 滑入 |
| 证据面板关闭 | 偶尔 | 同路径同速退出（Apple 空间一致性：从右进出右） |
| 侧栏菜单选中/分组切换 | 每日多次 | 极简：颜色/指示条 transition 120–150ms，无位移入场 |
| 章节目录跳转（右侧） | 阅读中频繁 | 滚动为浏览器原生平滑滚动，不叠加元素动画 |
| 列表行 hover / :active | 高频 | CSS transition：hover 背景 120ms；:active scale(0.97) |
| 钻取前进/返回（路由切换） | 中频 | 复用现有 `motion-rise` 页面入场；统一为前进/返回同曲线，不新增方向性幻灯 |
| 空状态/加载态切换 | 状态类 | opacity 150ms fade，不做位移 |

硬规则（两技能与项目规范一致）：只用 `motion/react` 与 CSS transition；只动 `transform`/`opacity`；入场 ease-out、禁 ease-in；从 scale(0.95)+opacity:0 起，禁 scale(0)；弹层 `transform-origin` 指向触发元素，模态居中例外；UI 动画 <300ms；`MotionConfig`/`useReducedMotion` 全局响应 `prefers-reduced-motion`，退化为直接切换。

### 1.2 材质与层级（apple-design §12）

- 证据面板 = 平行非阻塞面板：半透明背景 + `backdrop-blur`，**不加深色 scrim**（不打断阅读流）；面板比正文更"厚"（更强 blur + 阴影）以区分层级。
- 侧栏与右侧目录维持现有样式基线，不引入玻璃拟态重做；本任务不做全站视觉改版，只保证新增元素与 Nova 风格一致。

### 1.3 性质视觉语言落地（PRD 交付物 3）

五种形态映射到现有组件，不新造体系：

- **结论（报告）**：`report-prose` 长文阅读样式（已有）。
- **配置**：规格表 = `ui/table` 两列"字段/值"参考表样式（新封装一个轻量 `SpecTable`，仅字段名+值+可选说明，供采集源/任务定义区复用）。
- **证据 / 原始文档**：档案样式 = 现有证据卡片（来源、版本、时间、位置元信息先行，原文与原件入口随后）——已有组件直接复用。
- **执行（Run/处理）**：状态时间线样式 = 现有 `processing-stages`/步骤列表样式。
- **徽章**：只出现在混性质页面内部区块标题（任务页定义区 vs 执行区、采集源页定义区 vs 状态区），用 `ui/badge` 现有 variant，词表 `结论/证据/原始文档/配置/执行`。

## 2. 报告页重设计（PRD 交付物 11，本任务核心）

### 2.1 单文档布局

```
[返回列表] [报告标题 · 徽章:结论]                    （仅页头一行）
┌─────────────────────────────┬──────────────┐
│  正文（长文阅读，max-w 居中）  │  目录（sticky）│
│  摘要 → 章节 → 待解问题      │  · 摘要       │
│  参考来源（引用全表）         │  · 章节1…N    │
│  附录：来源独立性与指标口径    │  · 待解问题   │
│  资料覆盖限制                │  · 参考来源   │
│  证据包（全量清单，档案卡）    │  · 附录…      │
│  研究用量                    │              │
└─────────────────────────────┴──────────────┘
```

- 删除四个 Tab 及其容器；原各 Tab 内容按上表归位为文档的连续章节，顺序 = 阅读时的自然依赖（正文 → 引用 → 附录 → 证据 → 用量）。
- 对比视图（`?compare=`）保持现有行为：激活时替换正文区，返回即回文章。
- `research-article.tsx`、`source-independence`、`fact-list`、`usage-summary`、`report-comparison` 组件全部复用，只重排容器。

### 2.2 右侧目录

- 宽屏（`lg+`）sticky 右栏，列出正文标题锚点；滚动联动高亮当前章节（IntersectionObserver，无动画，只换样式类）；点击 `scrollIntoView({behavior:'smooth'})`，reduced-motion 下自动变为即时跳转。
- 目录是文档结构的可视化，无标题文字外的任何说明。
- 移动端/窄屏：目录不渲染（`hidden lg:block`）。

### 2.3 证据面板（overlay，不推挤正文）

- 点正文或章节来源中的 [E*]：右侧 overlay 面板（`fixed right-0`，宽约 28–34rem，半透明 + blur），显示该引用的证据：片段文本、关联 Fact、来源/版本/时间元信息、原件入口、"查看文档详情"链接（批次三）。
- **正文不重排**：overlay 定位不影响文档流，滚动位置天然不动；这是"正文不跳动"的确定性实现，避免 resizable 分栏 reflow 移动正文。
- 进出：从右滑入/滑出（180–240ms，ease-out，同路径），可中途再次点击或 Esc 关闭（`motion/react` AnimatePresence，可打断）。
- 面板内滚动独立；内容超长时面板内部滚动，不带动正文。
- 移动端：同一面板降级为底部 Sheet（现有 `ui/sheet`），内容一致。
- 证据数据已随 `reportDetail.evidence` 全量下发，无需新请求。

### 2.4 现状与改动的组件映射

| 现状 | 去向 |
| --- | --- |
| Tabs 容器 + 4 个 TabsContent | 删除；内容移入文档流对应位置 |
| 证据包 Tab 的列表 + 引用高亮 | "证据包"文档章节，保留 cited 标记 |
| 来源与指标 Tab（MetricComparisons/SourceIndependence） | 附录区两节 |
| 用量 Tab | 文档尾"研究用量"节 |
| [E*] Dialog（research-article 内） | 改为触发证据面板；Dialog 逻辑迁移，移动端复用 Sheet |
| "对应 Run" 链接 | 保留，放用量节与证据面板内 |

## 3. 其余页面 IA（PRD 交付物 6–10 摘要）

- **概览**：区块顺序改为 需要处理（空时不渲染）→ 最新报告 → 最近入库 → 存量/流入紧凑行 → 来源分布；最近入库行整行可点 → `/documents/:id`；来源行 → `/sources`；报告行 → 报告详情。需处理条目保留现有跳转并补齐到对应页签。
- **采集源**：上区"配置定义"（SpecTable：connector、feed/api 地址、节奏、启用、映射），下区"采集状态"（现有状态表）；行点击 → 情报检索预填 `source=` 过滤。
- **任务**：上区"任务定义"（SpecTable + 类型徽章），下区"执行情况"（现有 Run 列表 + 触发按钮，触发确认文案展示任务将执行的步骤）。
- **运行**：菜单名保持"运行"；Run 详情顶部补"返回运行列表"明确层级（现有返回逻辑核对补齐）；步骤/模型调用/积压沿用现有分区，区块标题按需加执行徽章。
- **情报检索**：检索框 placeholder 给示例查询（语义模式示例："美联储降息对市场的影响"；精确模式示例："来源 SEC · 主题 HBM"）；结果条目：片段命中用档案样式、Fact 命中用数值样式（FactTable），点击 → `/documents/:id`。
- 全站删除实现视角 description（`PageHeader` 传空或删除该 prop，组件保留兼容）。

## 4. 文档详情路由（PRD 交付物 12–13）

- 新路由 `/documents/:documentId`（`router.tsx` + lazy 页面），数据用现有 `GET /api/documents/{id}`（返回 document、processing_stages、chunks、versions、collection_state）与 `GET /api/documents/{id}/facts`，**后端零改动**。
- `components/document-details.tsx` 已是共享组件：新页面直接组合它，不重写；情报页 Sheet 改为跳转该路由（Sheet 保留在报告证据面板的移动端形态，不再承担全量文档详情）。
- 页面内提供：所属来源 → `/sources`（锚到该来源）、对应 Run（如来自报告上下文则带 `?run=`，常规入口无 Run 上下文时不显示该链接）、原件查看/下载（走现有鉴权端点）。
- 钻取动效：路由切换复用 `motion-rise`；前进/返回同曲线，满足空间一致性。

## 5. 权衡与风险

- **删 Tab 是破坏性 UI 变更**：`research-page.test.tsx` 中 Tab 相关断言全部重写；这是接受的成本（测试跟随行为）。
- **证据面板 overlay 在极窄宽屏（~1024px）可能遮住正文右缘**：面板打开时正文加临时右 padding（transform/width transition 均可，正文滚动位置不受影响），或面板宽度随断点收窄；实现时取遮盖最小的方案。
- **滚动联动高亮**在章节极短时可能抖动：用 rootMargin 钝化，不做逐像素更新。
- 不引入新依赖；`motion`、`react-resizable-panels`（本设计未用其于报告页，仅评估过）、`ui/sheet` 均已在库内。
