---
id: k-0f81ad15ebea
title: 完善项目的开发规范
status: delivered
stage: null
workflow: feature
verification: self
parent: null
dependsOn: []
priority: P1
createdAt: 2026-12-14T00:37:12.083Z
---

## 目标与范围

给 Stocks 的 `implement` 和 `review` 环节提供共用的 `.knit/standards/development.md`，同步清理根目录 `AGENTS.md`。根目录保留对所有 Agent 生效的约束和文档入口，具体开发与核对方法由项目规范维护。

[开发规范建议稿](proposal.md) 的正文已获 Owner 确认写入。Owner 同时要求清理 `AGENTS.md`，删除失效的 Trellis 入口、旧目录引用、重复内容和过时的前端描述，保留现行项目边界。

由主会话与 Owner 共同完成。主会话负责写入受保护的规范目录，不派发执行者。按以下顺序推进。

1. 使用已确认的建议稿。逐条依据和文档差异保留在任务目录。
2. 写入前核对正文涉及的运行命令。项目测试和构建只在 `100.120.14.84` 的本任务隔离目录中执行。分别核对 `TEST_DATABASE_URL` 与 `DATABASE_URL` 的目标库，使用独立的卷和端口，避开同机 `/opt/stocks` 部署。只验证稿中涉及的入口，后端与前端各选代表性用例，按需核对全新库初始化、构建及 Web 就绪。记录实际命令、关键结果、跳过原因和清理情况。缺少 SSH、依赖或服务时如实标明未验证，不能回退本机或把跳过计为通过。
3. 若实际运行发现命令有误，先更正建议稿并说明差异。仅将确认过的正文写入正式文件。保留下面的文件头，正文不重复标题，不附依据表、时间、编写过程或验证记录。
4. 整理 `AGENTS.md` 并链接正式规范。保存后运行 `knit standards list`，确认文件在目标环节生效，并把加载结果与项目命令的验证结果分开报告。

```markdown
---
title: 开发规范
stages: [implement, review]
---
```

**范围外**

- 沿用 `AGENTS.md` 和 Knit 通用工程规范，不重抄项目定位、文档索引、通用原则或已有工具能直接拦截的格式规则。仅写跨任务可用的项目约定。单模块状态机、业务字段与阶段方案继续由领域文档维护。
- 不修改业务代码、配置、测试、领域文档、其他规范或工作流。不恢复当前工作区缺失的 `.trellis/`，也不把它作为执行前置条件。不新增依赖、服务、强制全量测试或独立审查流程。

## 完成条件

- Owner 已看过带依据的建议稿并明确同意最终正文。每条都能从任务材料定位到现有实现、配置或测试，文档差异已向 Owner 说明。
- 正式文件与确认稿一致，只有上述文件头和规则正文。任务材料之外只新增 `.knit/standards/development.md`、修改 `AGENTS.md`。
- `AGENTS.md` 无失效的 Trellis 或旧 Agent 目录引用，链接可读，保留不做迁移与旧版兼容、证据追溯、权限、远程隔离和最小测试等全局约束。
- 稿中运行命令有对应的远程实测结果，受环境限制的项目逐项说明原因和未验证范围。没有使用既有部署的数据或遗留本任务的临时资源。
- `knit standards list` 列出项目规范 `development.md`，标题为「开发规范」，适用于 `implement`、`review`，没有环节缺失、无效或不会注入的警告。

## 待澄清

无。

## 相关资料

- `.knit/tasks/12-14-bootstrap-standards/proposal.md` — 审阅正文、逐条依据、现状差异和验证状态。
- `.knit/workflow.yaml` — 核对 `implement` 和 `review` 环节标识。
- `docs/architecture.md#技术与部署` — 核对技术选型与进程边界，区分规划与已安装依赖。
- `docs/data.md#Intelligence Repository 与存储` — 核对原件写入、版本与证据引用。
- `docs/execution.md#同一任务运行与异常处理` — 核对活跃 Run、排队和领取职责。
- `docs/interface.md#Owner 会话与 API 边界` — 核对路由保护、写操作和错误展示。
- `docs/quickstart.md#Development quickstart` — 核对新库、Web 检查和同源入口。
- `compose.yaml` — 核对服务就绪、显式卷名、端口和隔离变量。

## 结果

已将 Owner 确认的 9 条规范原样写入 .knit/standards/development.md，清理 AGENTS.md 的失效引用、重复规则及过时说明。knit standards list 显示 implement 和 review 均加载，无警告。远程核对正文一致性及指南和建议稿的 52 个链接。1 项后端、9 项前端测试通过，前端构建、全新库初始化与模型比对、Web 同源登录、文档访问和 CSRF 验证通过。Docker Hub 元数据和完整后端依赖安装超时，使用已有运行镜像挂载当前代码和前端产物完成验证。任务隔离资源已清理。详见 proposal.md 实测记录。
