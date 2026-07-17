import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const origin = process.env.NOETHER_SMOKE_ORIGIN ?? "http://127.0.0.1:8787";
const mcpEndpoint = `${origin}/api/noether`;
const appRoot = fileURLToPath(new URL("..", import.meta.url));
const obsoleteGeneratedState = fileURLToPath(new URL("../dist/server/.wrangler", import.meta.url));
const runtimeConfigPath = fileURLToPath(new URL("../wrangler.runtime.json", import.meta.url));
const isWindows = process.platform === "win32";
const childEnvironment = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => name !== "Path"),
);
const child = process.env.NOETHER_SMOKE_ORIGIN
  ? null
  : spawn(
      isWindows ? (childEnvironment.ComSpec ?? "cmd.exe") : "npm",
      isWindows ? ["/d", "/s", "/c", "npm.cmd start"] : ["start"],
      {
        cwd: appRoot,
        env: childEnvironment,
        stdio: ["ignore", "pipe", "pipe"],
        windowsHide: true,
      },
    );

let output = "";
if (child) {
  child.stdout.setEncoding("utf8");
  child.stderr.setEncoding("utf8");
  child.stdout.on("data", (chunk) => { output += chunk; });
  child.stderr.on("data", (chunk) => { output += chunk; });
}

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function stopChildTree() {
  if (!child || child.exitCode !== null || child.signalCode !== null) return;
  if (isWindows) {
    try {
      execFileSync("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
        timeout: 5_000,
        windowsHide: true,
      });
    } catch {
      // The Worker may have exited between the status check and taskkill.
    }
  } else {
    child.kill("SIGTERM");
  }
  child.stdout.destroy();
  child.stderr.destroy();
  child.unref();
}

const batch = Array.from({ length: 5 }, (_, index) => ({
  jsonrpc: "2.0",
  id: index + 1,
  method: "ping",
}));

try {
  if (child) {
    let ready = false;
    for (let attempt = 0; attempt < 40; attempt += 1) {
      if (child.exitCode !== null) break;
      try {
        const response = await fetch(`${origin}/`, { signal: AbortSignal.timeout(500) });
        ready = response.status === 200 && (await response.text()).includes("NOETHER");
        if (ready) break;
      } catch {
        await delay(500);
      }
    }
    assert.ok(ready, `Production Worker did not become ready.\n${output.slice(-4_000)}`);
  }

  const batchResponse = await fetch(mcpEndpoint, {
    method: "POST",
    headers: {
      accept: "application/json, text/event-stream",
      "content-type": "application/json",
    },
    body: JSON.stringify(batch),
  });

  const batchText = await batchResponse.text();
  assert.equal(batchResponse.status, 413, batchText);
  assert.match(batchText, /limited to four messages/);

  const initializeResponse = await fetch(mcpEndpoint, {
    method: "POST",
    headers: {
      accept: "application/json, text/event-stream",
      "content-type": "application/json",
      "mcp-protocol-version": "2025-06-18",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "noether-production-smoke", version: "0.2.0" },
      },
    }),
  });
  const initializeText = await initializeResponse.text();
  assert.equal(initializeResponse.status, 200, initializeText);
  const initialized = JSON.parse(initializeText);
  assert.equal(initialized.result?.serverInfo?.name, "noether-curiosity-companion");

  const pageResponse = await fetch(`${origin}/`);
  assert.equal(pageResponse.status, 200);
  assert.match(pageResponse.headers.get("content-type") ?? "", /^text\/html\b/i);

  const routeContracts = [
    ["/lab", "AI can answer a different question than the one in your head."],
    ["/cosmos", "Three semantic seeds sealed until release"],
    ["/conservation", "No measured result exists in this initial view."],
    ["/mission", "ONE OBJECT · ONE LIVE MODEL"],
  ];
  for (const [pathname, marker] of routeContracts) {
    const routeResponse = await fetch(`${origin}${pathname}`);
    const routeHtml = await routeResponse.text();
    assert.equal(routeResponse.status, 200, pathname);
    assert.match(routeHtml, new RegExp(marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")), pathname);
  }

  const assetContracts = [
    ["/data/artemis-ii/artemis-ii-eme2000.v1.json", "noether.artemis-ii.reference.v1"],
    ["/data/pinn/evidence/manifest.v1.json", "noether.conservation.manifest.v1"],
  ];
  for (const [pathname, schemaVersion] of assetContracts) {
    const assetResponse = await fetch(`${origin}${pathname}`);
    assert.equal(assetResponse.status, 200, pathname);
    const artifact = await assetResponse.json();
    assert.equal(artifact.schemaVersion, schemaVersion, pathname);
  }
  assert.equal(
    existsSync(obsoleteGeneratedState),
    false,
    "Production Worker recreated state below dist/server/.wrangler.",
  );

  console.log(`NOETHER production Worker smoke passed at ${origin}: MCP gate, five routes, pinned data, and generated-state are clean.`);
} finally {
  await stopChildTree();
  rmSync(runtimeConfigPath, { force: true });
}
