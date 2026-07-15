import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the NOETHER museum foyer without scientific leakage", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>NOETHER[^<]*Museum of Testable Answers<\/title>/i);
  assert.match(html, /Make a prediction before the machine gets to persuade you\./);
  assert.match(html, /START THE GUIDED TOUR/);
  assert.match(html, /HALLUCINATION HORIZON/);
  assert.match(html, /ARTEMIS MISSION ROOM/);
  assert.doesNotMatch(html, /data-frozen-learner-source=""/);
  assert.doesNotMatch(html, /Position RMSE|20\.2°|NON-DISCRIMINATING|DISCRIMINATING · ABOVE/);
  assert.doesNotMatch(html, /Your site is taking shape|Codex is working|react-loading-skeleton|codex-preview/i);
});

test("server-renders the moved Intuition Lab with evidence sealed", async () => {
  const response = await render("/lab");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Intuition Lab[^<]*NOETHER<\/title>/i);
  assert.match(html, /AI can answer a different question than the one in your head\./);
  assert.match(html, /eccentric orbit dataset/);
  assert.match(html, /data-frozen-learner-source=""/);
  assert.match(html, /Predict before reveal/);
  assert.match(html, /no live model call/i);
  assert.doesNotMatch(html, /Position RMSE|20\.2°|NON-DISCRIMINATING|DISCRIMINATING · ABOVE/);
});

test("COSMOS is a bounded prelude and carries only the allowlisted example", async () => {
  const response = await render("/cosmos");
  const source = await readFile(new URL("../app/cosmos/cosmos-lab.tsx", import.meta.url), "utf8");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Hallucination Horizon/i);
  assert.match(html, /saved example · no live model call/i);
  assert.match(source, /href="\/lab\?demo=orbit-v1"/);
  assert.match(source, /step >= 1[\s\S]*routeLabels/);
  assert.match(source, /step >= 3[\s\S]*evidenceCounter/);
  assert.doesNotMatch(html, /SOURCE IS WEAKER|DISTANCE LAW CHANGES|ENVIRONMENT INTERFERES|EVIDENCE ADDED ON THIS PAGE/);
  assert.doesNotMatch(html, /Position RMSE|20\.2°|CIRCULAR TRAP|DISCRIMINATING EXPERIMENT/);
});

test("removes the starter identity and preserves the M0 authority boundary", async () => {
  const [page, labPage, lab, css, cosmosCss, layout, packageJson, startWorker, hosting, envExample, gitignore] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/lab/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/noether-lab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/cosmos/cosmos.module.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../scripts/start-production-worker.mjs", import.meta.url), "utf8"),
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../.env.example", import.meta.url), "utf8"),
    readFile(new URL("../.gitignore", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<RoomThresholds \/>/);
  assert.match(page, /room="lobby"/);
  assert.match(labPage, /<NoetherLab entryContext=/);
  assert.match(lab, /createSession|transitionSession|runExperiment/);
  assert.match(lab, /Evidence sealed/);
  assert.doesNotMatch(lab, /GPT prediction · compiled model · trajectories/);
  assert.match(lab, /data-frozen-learner-source/);
  assert.match(lab, /actIndex === 0 && event\.type === "interpretation_received"/);
  assert.match(lab, /Open the radial range/);
  assert.match(lab, /Change the semantic class, not the tuning knob/);
  assert.match(lab, /LAB_DIRECTOR_PIPS/);
  assert.match(lab, /belief-replay-drawer/);
  assert.match(layout, /applicationName:\s*"NOETHER"/);
  assert.match(layout, /@fontsource-variable\/newsreader/);
  assert.match(layout, /@fontsource-variable\/ibm-plex-sans/);
  assert.match(layout, /@fontsource\/ibm-plex-mono/);
  assert.match(packageJson, /"name": "noether-learning-instrument"/);
  assert.match(packageJson, /vinext dev --hostname 127\.0\.0\.1/);
  assert.match(packageJson, /node scripts\/start-production-worker\.mjs/);
  const packageContract = JSON.parse(packageJson);
  assert.equal(packageContract.devDependencies["@cloudflare/vite-plugin"], "1.45.0");
  assert.equal(packageContract.devDependencies.vite, "8.1.4");
  assert.equal(packageContract.devDependencies.wrangler, "4.111.0");
  assert.match(packageContract.overrides["@babel/core"], /^\^7\.29\.7$/);
  assert.match(packageContract.overrides["js-yaml"], /^\^4\.3\.0$/);
  assert.match(packageContract.overrides.postcss, /^\^8\.5\.10$/);
  assert.match(startWorker, /"--persist-to", "\.wrangler\/production-state"/);
  assert.match(startWorker, /CLOUDFLARE_CF_FETCH_ENABLED:\s*"false"/);
  assert.match(startWorker, /WRANGLER_CACHE_DIR:/);
  assert.match(startWorker, /runtimeConfigPath = path\.join\(root, "wrangler\.runtime\.json"\)/);
  assert.match(startWorker, /"--config", "wrangler\.runtime\.json"/);
  assert.doesNotMatch(startWorker, /"--config",\s*path\.join\(root, "dist"/);
  assert.doesNotMatch(startWorker, /"--persist-to",\s*"dist\//);
  assert.match(gitignore, /^\/wrangler\.runtime\.json$/m);
  assert.doesNotMatch(packageJson, /react-loading-skeleton|drizzle|starter/i);
  const hostingConfig = JSON.parse(hosting);
  assert.match(hostingConfig.project_id, /^appgprj_/);
  assert.equal(hostingConfig.d1, null);
  assert.equal(hostingConfig.r2, null);
  assert.match(envExample, /requires no secrets/i);

  assert.match(css, /height:\s*100svh/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /@media \(max-width:\s*720px\)/);
  assert.match(css, /\.mobile-source-toggle[\s\S]*?min-height:\s*44px/);
  assert.match(css, /\.wordmark a[\s\S]*?min-width:\s*44px[\s\S]*?min-height:\s*44px/);
  assert.match(cosmosCss, /@media \(max-height:\s*600px\) and \(min-width:\s*521px\)/);
  assert.doesNotMatch(css, /(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/i);
  assert.doesNotMatch(css, /box-shadow|text-shadow/i);
  const declarationsOutsideTokens = css.replace(/:root\s*\{[\s\S]*?\}/, "");
  assert.doesNotMatch(declarationsOutsideTokens, /#[\da-f]{3,8}|rgba?\(|hsla?\(/i);
  assert.doesNotMatch(declarationsOutsideTokens, /border-radius:\s*(?:-?\d|[a-z-]+%)/i);
  assert.doesNotMatch(declarationsOutsideTokens, /font-family:\s*["']/i);
  assert.doesNotMatch(cosmosCss, /(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/i);
  assert.doesNotMatch(cosmosCss, /box-shadow|text-shadow|backdrop-filter/i);
  assert.doesNotMatch(cosmosCss, /#[\da-f]{3,8}|rgba?\(|hsla?\(/i);

  await assert.rejects(access(new URL("../app/_sites-preview/SkeletonPreview.tsx", import.meta.url)));
  await assert.rejects(access(new URL("../public/file.svg", import.meta.url)));
  await assert.rejects(access(new URL("../db/index.ts", import.meta.url)));
});
