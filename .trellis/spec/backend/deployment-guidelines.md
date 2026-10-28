# 单机 Compose 部署规范

## Scope / Trigger

- Trigger：修改 `compose.yaml`、后端/前端 Dockerfile、Nginx 配置、发布端口或生产
  健康检查时适用。产品边界仍由 `docs/architecture.md`、`docs/interface.md` 与
  `docs/quickstart.md` 维护。
- 调整 Worker/CLI 配置参数默认值时同时检查 Compose 启动命令；产品路径优先级与参数归属见
  [执行契约](../../../docs/execution.md)。

## Signatures

- 服务：`postgres`、`api`、`worker`、`web`。`api` 与 `worker` 使用同一后端镜像；
  `web` 是多阶段前端构建，运行阶段只保留 Nginx 与静态产物。
- `WorkerContext.from_settings(**overrides)`：未显式覆盖的路径由同一 `Settings` 实例提供；
  CLI parser 使用 `None` 区分未传参数与实际覆盖。
- 唯一主机发布端口：
  `${WEB_BIND_ADDRESS:-0.0.0.0}:${WEB_PORT:-8080}:8080`。
- 内部健康检查：API `GET http://127.0.0.1:8000/health`；Web
  `GET http://127.0.0.1:8080/health`；PostgreSQL 使用 `pg_isready`。

## Contracts

- CLI 不得把内置配置文件名放入 parser 默认值后无条件传给 Worker，否则会覆盖部署设置。
  只传实际提供的覆盖；在执行分支按需读取 Settings，保留 `--help` 与已有记录检查的惰性边界。
  Compose 的 API/Worker 必须共用配置环境与可读挂载，不在 Worker command 固定文件名。- Nginx 必须提供 `/` 与 SPA fallback，并把 `/api/`、`/health` 代理到 `api:8000`；
  浏览器保持单源 Cookie 与 CSRF 语义，API 和数据库不得绕开认证直接暴露。
- Nginx 必须按请求解析 `api` 的地址，不得只在启动时解析并缓存：Compose 重建 `api`
  会分配新 IP，缓存地址会让 Web 一直代理到已消失的容器并返回 `502`，而
  `api` 自身仍是 `healthy`，`--wait` 也不会报错。当前实现用
  `resolver 127.0.0.11 valid=10s` 加变量 `proxy_pass`；此时不能再用字面 URI，
  需显式转发 `$request_uri`（`/health` 转发固定后缀）。
- PostgreSQL、API、Worker 不配置 `ports`。如需测试 SSH 访问，用 SSH 隧道或
  仅绑定 `127.0.0.1` 的临时 override，不改生产 `compose.yaml`。
- `TARGET_PLATFORM` 默认 `linux/amd64`；目标 ARM 部署显式设为 `linux/arm64`。
  平台构建成功不等于目标机器运行通过。
- `OWNER_COOKIE_SECURE=false` 只用于回环 HTTP 验证；跨设备 HTTPS 入口必须为
  `true`。生产 TLS 与反向代理由主机提供。
- 根构建上下文使用 allowlist，只允许 `frontend/` 与 `deploy/nginx.conf`；
  凭据、`.env`、`.git`、依赖目录、构建产物与 macOS `._*` 文件不得进入镜像。
- 部署文档与 `.env.example` 中的占位凭据使用 `{{PASSWORD_*}}` / `{{SECRET_*}}` 模板 token
  并附自解释注释；不要写入纯文本示例密码——本仓库环境会把纯文本占位自动改写为模板
  token，直接按约定写 token 即可（2026-10-28 在 `.env.example` 实测确认）。

## Validation & Error Matrix

| 条件 | 预期处理 |
| --- | --- |
| 自定义配置路径 | 核对 API/Worker 解析出的路径和持久 Run/模型调用身份，不能仅确认环境变量存在 |
| CLI 显式覆盖、文件缺失或非法 | 显式路径优先；保留入口已有结构化错误码与退出码 |
| 缺少数据库密码或配置 | Compose 解析失败，不启动只完成一半的服务栈 |
| 前端资源缺失 | `/assets/` 返回 `404`，不得用 `index.html` 冒充脚本 |
| 已认证的 SPA 深链接 | 返回应用入口，刷新不丢当前阅读上下文 |
| 匿名访问 API 或原件 | `401` 稳定错误，不泄露存储或 Provider 细节 |
| 变更请求缺少 CSRF | `403`，状态不变 |
| 模型配置不可用 | 触发或续扫返回 `503 MODEL_CONFIGURATION_UNAVAILABLE`，固定消息，不创建 Run |
| Web 或 API 未就绪 | Compose `--wait` 返回失败；不能把单个容器 running 当作可用 |
| 重建 `api` 后经 Web 访问 | 新地址立即可用（最多一个 `valid` 周期）；不得持续 `502` |
| 目标 ARM 实机不可用 | 记录构建或运行哪一步未执行，保留 pending |

## Good / Base / Bad Cases

- 配置案例：Good 为自定义来源/任务/模型经 API 入队并由 Settings 构建的 Worker 持久化结果；
  Base 为无覆盖时使用内置默认；Bad 为 `.env` 已配置却被 Compose 固定参数覆盖。
- Good：全新卷执行 `alembic upgrade head` 与 `check` 后启动完整栈，以 Web 端口完成
  health、登录、CSRF、报告/原件和 SPA smoke，并从 `ss`/Compose 输出确认只有 Web 发布。
- Base：无真实 Provider/S3 时仍验证受保护的读取与稳定失败边界，把真实外部接入标为 pending。
- Bad：发布 API `8000` 或 PostgreSQL `5432`；把 API 端口当作浏览器入口；仅在 amd64
  构建成功就声称 ARM 部署通过；在 Nginx 静态 `location` 中重新声明安全头导致 server
  层头被覆盖；为构建方便把整个仓库送入 Docker 上下文。

## Tests Required

- 配置入口变更按影响选择 `test_worker_processing.py`、`test_execution.py`、
  `test_collection.py`、`test_search_cli.py` 中的默认/显式覆盖、错误及惰性回归。
  Compose config 需核对两服务最终路径、挂载与 Worker command；受控模型验收不能声称真实 Provider 成功。
- `docker compose config --quiet`，并断言 API/PostgreSQL/Worker 无发布端口、只有 Web
  有绑定入口。
- 在隔离数据库中跑新库初始化与 `alembic check`，然后启动完整栈执行 health、根页面、
  深路径 SPA fallback、匿名拒绝、登录、CSRF 顺序、认证读取、原件保护和登出。
- 检查响应头含 `nosniff`、`Referrer-Policy: same-origin` 与
  `X-Frame-Options: DENY`；API location 设置了自己的 `add_header` 后需重复继承所需
  安全头，并设置 `Cache-Control: no-store`。确认静态资源可缓存、HTML 入口不缓存。
- 运行 Worker `--once`，空队列应正常退出并输出 scheduler/execution/processing 摘要。
- 验证 `api` 地址变化时 Web 仍可达：重建或换 IP 后不重启 `web`，经 Web 端口访问
  `/health` 与 `/api/` 应仍为 `200`/`401`。仅在 `web` 启动时解析一次的配置会在这一步
  返回 `502`，而两个容器各自仍报告 `healthy`。
- ARM 验证区分“配置解析成功”“跨平台镜像构建成功”“ARM 实机启动与端点 smoke 成功”。

## Wrong vs Correct

### Wrong

```yaml
api:
  ports:
    - "8000:8000"
```

### Correct

```yaml
web:
  ports:
    - "${WEB_BIND_ADDRESS:-0.0.0.0}:${WEB_PORT:-8080}:8080"
```

API 只留在内部网络；浏览器通过 Web 同源代理访问。

```python
# Wrong：未传 CLI 参数仍覆盖 Settings
parser.add_argument("--config", default="config/tasks.yaml")
# Correct：缺省路径由 Settings 提供，仅传真实覆盖
parser.add_argument("--config", default=None)
overrides = {} if args.config is None else {"task_config_path": args.config}
context = WorkerContext.from_settings(**overrides)
```
