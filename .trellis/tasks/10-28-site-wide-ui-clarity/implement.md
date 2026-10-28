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
