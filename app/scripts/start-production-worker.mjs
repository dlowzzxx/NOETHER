import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const environment = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => name !== "Path"),
);

Object.assign(environment, {
  XDG_CONFIG_HOME: path.join(root, ".wrangler", "xdg"),
  WRANGLER_LOG_PATH: path.join(root, ".wrangler", "logs"),
  WRANGLER_WRITE_LOGS: "false",
});

const child = spawn(process.execPath, [
  path.join(root, "node_modules", "wrangler", "bin", "wrangler.js"),
  "dev",
  "--config", "dist/server/wrangler.json",
  "--local",
  "--ip", "127.0.0.1",
  "--port", "8787",
  "--persist-to", ".wrangler/production-state",
  "--show-interactive-dev-session=false",
], {
  cwd: root,
  env: environment,
  stdio: "inherit",
  windowsHide: true,
});

const exitCode = await new Promise((resolve, reject) => {
  child.once("error", reject);
  child.once("exit", (code) => resolve(code ?? 1));
});

process.exitCode = exitCode;
