import { spawn } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const environment = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => name !== "Path"),
);

Object.assign(environment, {
  CLOUDFLARE_CF_FETCH_ENABLED: "false",
  XDG_CONFIG_HOME: path.join(root, ".wrangler", "xdg"),
  WRANGLER_CACHE_DIR: path.join(root, ".wrangler", "cache"),
  WRANGLER_LOG_PATH: path.join(root, ".wrangler", "logs"),
  WRANGLER_WRITE_LOGS: "false",
});

// Wrangler roots temporary build state beside the user config. The Vinext
// build emits its config inside dist/server, which would recreate
// dist/server/.wrangler and make the generated bundle self-mutating. Mirror
// the generated config at the app root and rewrite its relative entry paths.
const generatedConfigPath = path.join(root, "dist", "server", "wrangler.json");
const runtimeConfigPath = path.join(root, "wrangler.runtime.json");
const runtimeConfig = JSON.parse(readFileSync(generatedConfigPath, "utf8"));
runtimeConfig.main = "dist/server/index.js";
runtimeConfig.assets = { ...runtimeConfig.assets, directory: "dist/client" };
runtimeConfig.build = { ...runtimeConfig.build, watch_dir: "dist/server" };
writeFileSync(runtimeConfigPath, `${JSON.stringify(runtimeConfig)}\n`, "utf8");

const child = spawn(process.execPath, [
  path.join(root, "node_modules", "wrangler", "bin", "wrangler.js"),
  "dev",
  "--config", "wrangler.runtime.json",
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
