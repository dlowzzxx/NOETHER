import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

// Codex's Windows sandbox can expose both PATH and Path. Windows process
// creation rejects the duplicate even though they are equivalent there.
const childEnvironment = Object.fromEntries(
  Object.entries(process.env).filter(([name]) => name !== "Path"),
);
childEnvironment.CLOUDFLARE_CF_FETCH_ENABLED = "false";

const isWindows = process.platform === "win32";
const child = spawn(
  isWindows ? (childEnvironment.ComSpec ?? "cmd.exe") : "npm",
  isWindows
    ? ["/d", "/s", "/c", "npm.cmd run dev -- --host 127.0.0.1"]
    : ["run", "dev", "--", "--host", "127.0.0.1"],
  {
    cwd: fileURLToPath(new URL("..", import.meta.url)),
    env: childEnvironment,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  },
);

let output = "";
child.stdout.setEncoding("utf8");
child.stderr.setEncoding("utf8");
child.stdout.on("data", (chunk) => { output += chunk; });
child.stderr.on("data", (chunk) => { output += chunk; });

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function stopChildTree() {
  if (child.exitCode !== null || child.signalCode !== null) return;
  if (isWindows) {
    try {
      execFileSync("taskkill.exe", ["/PID", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
        timeout: 5_000,
        windowsHide: true,
      });
    } catch {
      // The dev process may have exited between the status check and taskkill.
    }
    child.stdout.destroy();
    child.stderr.destroy();
    child.unref();
    return;
  }
  child.kill("SIGTERM");
  child.stdout.destroy();
  child.stderr.destroy();
  child.unref();
}

try {
  let response;
  let lastFetchError = "";
  const deadline = Date.now() + 75_000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) break;
    try {
      const candidate = await fetch("http://127.0.0.1:3000/", {
        signal: AbortSignal.timeout(3_000),
      });
      if (candidate.status === 200) {
        response = candidate;
        break;
      }
      lastFetchError = `HTTP ${candidate.status}`;
    } catch (error) {
      lastFetchError = error instanceof Error ? error.message : String(error);
    }
    await delay(250);
  }

  assert.ok(
    response,
    `Vinext did not serve 127.0.0.1:3000 (${lastFetchError || "no response"}).\n${output.slice(-4_000)}`,
  );
  assert.equal(response.status, 200, output.slice(-4_000));
  const homeHtml = await response.text();
  assert.match(homeHtml, /START THE GUIDED TOUR/);
  assert.doesNotMatch(homeHtml, /data-frozen-learner-source=""/);

  const labResponse = await fetch("http://127.0.0.1:3000/lab");
  assert.equal(labResponse.status, 200);
  const labHtml = await labResponse.text();
  assert.match(labHtml, /data-frozen-learner-source=""/);
  assert.doesNotMatch(labHtml, /Position RMSE|20\.2°|NON-DISCRIMINATING|DISCRIMINATING · ABOVE/);

  const cosmosResponse = await fetch("http://127.0.0.1:3000/cosmos");
  assert.equal(cosmosResponse.status, 200);
  const cosmosHtml = await cosmosResponse.text();
  assert.doesNotMatch(
    cosmosHtml,
    /SOURCE IS WEAKER|DISTANCE LAW CHANGES|ENVIRONMENT INTERFERES|MODEL CONTINUATION \/ RELEASED FOR TEST/,
  );

  const conservationResponse = await fetch("http://127.0.0.1:3000/conservation");
  assert.equal(conservationResponse.status, 200);
  const conservationHtml = await conservationResponse.text();
  assert.match(conservationHtml, /No measured result exists in this initial view\./);
  assert.doesNotMatch(conservationHtml, /7\.076|1463\.753|MODEL FAILURE \/ QUARANTINED/);

  const missionResponse = await fetch("http://127.0.0.1:3000/mission");
  assert.equal(missionResponse.status, 200);
  const missionHtml = await missionResponse.text();
  assert.match(missionHtml, /No trajectory, outcome, or NASA reference is present before commitment\./);
  assert.doesNotMatch(missionHtml, /ONE DOMINANT CONSEQUENCE|Closest lunar altitude|EARTH-CENTER RANGE/);

  console.log("Vinext reached 127.0.0.1:3000; all five museum routes passed their SSR gates.");
} finally {
  await stopChildTree();
}
