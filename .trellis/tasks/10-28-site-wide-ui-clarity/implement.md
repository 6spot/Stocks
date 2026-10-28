# 实施计划：全站界面清晰化

三批，每批独立提交、独立验收。全部验证在测试服务器执行（见 `.trellis/spec/backend/testing-guidelines.md`）；本机只编辑与打包。

## 批次一：全局基础

- [ ] 1.1 侧栏分组与改名（`app-shell.tsx`）：产出（研究报告、情报检索）/ 配置（采集源配置、任务配置）/ 运行（运行）；分组小字标签。
- [ ] 1.2 删除全站实现视角 description：各页 `PageHeader` 调用清理；`PageHeader` 组件保持兼容。
- [ ] 1.3 `SpecTable` 轻量规格表组件（components/），批次一先建、批次二接入页面。
- [ ] 1.4 列表行去向：概览最近入库文档行、采集源行、任务行整行可点（目标路由批次一先指到现有页面，批次三切换到文档详情）。
- 验证：`npx tsc --noEmit` + `vitest run`（测试服务器）；侧栏与页面走查截图存任务目录。

## 批次二：逐页 IA

- [ ] 2.1 概览重排：需要处理（空不占位）→ 最新报告 → 最近入库 → 存量/流入紧凑行 → 来源分布；各行出口接通。
- [ ] 2.2 采集源页两区化：配置定义（SpecTable）+ 采集状态；行点击 → `/intelligence?source=` 预填过滤。
- [ ] 2.3 任务页两区化：任务定义（SpecTable）+ 执行情况（Run 列表 + 触发按钮；触发确认展示任务步骤）。
- [ ] 2.4 运行页：Run 详情返回层级核对补齐；区块标题按需加执行徽章。
- [ ] 2.5 情报检索：placeholder 示例查询两模式各一；片段/ Fact 结果按档案/数值形态区分；FactTable 复用。
- 验证：同上 + 逐页三问走查记录（截图）。

## 批次三：报告页文档化 + 钻取闭环 + 动效

- [ ] 3.1 报告页删 Tab：内容按 design.md §2.1 归位为连续文档章节（复用 research-article、source-independence、fact-list、usage-summary 组件）。
- [ ] 3.2 右侧目录栏（lg+ sticky，IntersectionObserver 高亮，smooth scroll，reduced-motion 即时跳转）。
- [ ] 3.3 证据 overlay 面板：替换 [E*] Dialog；motion/react 进出（180–240ms，可打断）；正文零重排；移动端 Sheet 降级。
- [ ] 3.4 文档详情路由 `/documents/:documentId`：新页面组合现有 `DocumentDetails`；数据走现有 `/api/documents/{id}` 与 `/facts`（后端零改动）；情报页 Sheet 入口改为路由跳转。
- [ ] 3.5 跨层链接闭合：报告证据面板 → 文档详情；文档详情 → 采集源；`?run=` 上下文链接。
- [ ] 3.6 动效收尾：按 design.md §1.1 表格逐项核对参数；`MotionConfig reducedMotion` 全局确认；禁 scale(0)、ease-in、`transition: all` 专项检查。
- [ ] 3.7 `research-page.test.tsx` Tab 断言重写为文档布局断言；新增文档详情路由测试。
- 验证：全链路走查（报告 → [E*] → 面板 → 文档详情 → 来源/Run）；tsc + vitest + 报告 API smoke（测试服务器）。

## 收尾

- [ ] 4.1 `docs/interface.md` 主要视图描述同步（删 Tab、概览排序、文档详情路由、内容先于说明的交互基调）。
- [ ] 4.2 截图走查记录 + 验证结果写入任务目录。

## 回滚点

- 每批独立 commit，可按批 revert；报告页改动（批次三）与批次一/二无代码耦合，可单独回退。
- 后端零改动，无数据/部署回滚问题。

## 执行记录（主会话填写）

### 批次一（2026-10-29 完成）
- 子 Agent：stocks-ui-executor；远程 tsc 0 错误，vitest 82/82（基线 76 + 新增 6）。
- 1.1 侧栏分组：产出/配置/运行三组；移动端抽屉同步。1.2 六页页头 description 全部移除。1.3 SpecTable 组件+2用例。1.4 新增 NavigableRow；概览行→/intelligence?document=，采集源行→/intelligence?source=，任务行→/runs?task=（无后端改动，无降级）。

### 批次二（2026-10-29 完成）
- 远程 tsc 0 错误，vitest 91/91。
- 2.1 概览重排为 需要处理（空不渲染）→最新报告→最近入库→紧凑存量条（柱状图折叠 details）→来源分布。
- 2.2 采集源两区：配置定义 SpecTable 卡+采集状态表；缺字段显示"未配置"。
- 2.3 任务两区：定义卡+执行区；触发确认展示 task.configuration.steps（缺数据回退名称+类型）。
- 2.4 运行详情补返回链接；步骤/模型调用/用量加执行徽章。
- 2.5 语义 placeholder 示例；精确模式保持原示例（后端 exact_search 仅接受短代码，组合示例会被 422 拒绝）；**Fact 命中形态未做——检索 API 无 Fact 结果类型，按不编造原则跳过**；带 source/document 参数进入时筛选面板自动展开。

### 批次三（2026-10-29 完成）
- 远程 tsc 0 错误，vitest 96/96；vite build 通过。
- 3.1-3.2 Tab 删除，报告为连续文档（摘要→参考来源→附录→证据包→研究用量），lg+ 右侧目录 report-toc（IntersectionObserver 高亮）。
- 3.3 证据 overlay 面板 evidence-panel（180-240ms 可打断，无 scrim，移动端 Sheet 降级）；修复真实缺陷：未保存引用现在显示"引用未保存"状态而非静默关闭。
- 3.4 /documents/:documentId 路由复用 DocumentDetails，后端零改动；情报页 Sheet 撤销改为路由跳转（按不做旧版兼容未留重定向）。
- 3.5 链路闭合：报告→证据面板→文档详情→情报上下文（?chunk=）/来源配置/报告。
- 3.6 MotionConfig reducedMotion="user" 全局；无 ease-in/scale(0)/transition-all。
- 3.7 research 测试重写为文档布局断言；新增 document-detail 测试 5 例。

### 部署与 smoke（2026-10-29）
- 三批已 commit（4ae66f9）。
- /opt/stocks/frontend/src 同步三批代码（旧 src 备份在 /tmp/stocks-frontend-src-backup-20261028）后 docker compose up -d --build web，容器 healthy。
- smoke：/ 200；登录后 /api/overview 200；报告详情 200（8 章节/116 证据）；/api/documents/{id} 200（详情页所需字段齐全）。/api/health 401 为预期鉴权行为（仅 /health 公开）。

### 遗留
- 4.1 interface.md 同步与 4.2 走查记录见收尾批次； Fact 命中形态与精确模式示例文字两处小项待收尾批一并处理。
