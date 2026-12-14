import { execFileSync } from "node:child_process";
import { accessSync, constants, existsSync, realpathSync, statSync } from "node:fs";
import { delimiter, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export default async function knitBridge(pi: unknown) {
  if (process.env.KNIT_PI_EXECUTOR === "1") return;
  const root = resolve(fileURLToPath(new URL("../../", import.meta.url)));
  try {
    const windows = process.platform === "win32";
    const cli = windows ? undefined : (process.env.PATH ?? "").split(delimiter)
      .map((dir) => resolve(dir, "knit")).find((path) => {
        try {
          accessSync(path, constants.X_OK);
          return statSync(path).isFile();
        } catch { return false; }
      });
    if (!windows && !cli) throw new Error("PATH 中找不到可执行的 knit");
    const target = cli && realpathSync(cli);
    const bridge = target?.endsWith("/dist/cli/knit.js") && join(dirname(target), "../adapters/pi/bridge.js");
    const path = bridge && existsSync(bridge) ? bridge : execFileSync(cli ?? "cmd.exe",
      cli ? ["--pi-bridge-path"] : ["/d", "/c", "knit --pi-bridge-path"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trimEnd();
    const { registerPiBridge } = await import(pathToFileURL(path).href);
    // Pi 的加载器在扩展作用域内提供 TUI 模块。
    await registerPiBridge(pi, root, (specifier: string) => import(specifier));
  } catch (error) {
    throw new Error(`无法加载 Knit 的 Pi 桥接，请确认 PATH 上的 knit 已安装且支持此扩展。${error}`);
  }
}
