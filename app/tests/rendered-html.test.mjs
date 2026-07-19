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

test("server-renders the first-visit Bottleneck gate before the Curiosity Engine and no evidence", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>NOETHER[^<]*Curiosity Engine<\/title>/i);
  assert.match(html, /property="og:image" content="https:\/\/noether-intuition-lab\.aanisakrasniqi\.chatgpt\.site\/og-black-hole-v2\.png"/i);
  assert.match(html, /property="og:image:width" content="1672"/i);
  assert.match(html, /property="og:image:height" content="941"/i);
  assert.match(html, /name="twitter:card" content="summary_large_image"/i);
  assert.match(html, /aria-label="Opening NOETHER"/);
  assert.match(html, /CuriosityWorkbench/);
  assert.doesNotMatch(html, /What are you wondering\?|Living orbit scratch world|DRAG THE CYAN ARROW|Map this question/);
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

test("COSMOS server-renders THE BOUNDARY before the learner-authored encoder reveal", async () => {
  const response = await render("/cosmos");
  const source = await readFile(new URL("../app/cosmos/boundary-lab.tsx", import.meta.url), "utf8");
  const preservedLegacy = await readFile(new URL("../app/cosmos/cosmos-lab.tsx", import.meta.url), "utf8");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /The Boundary/i);
  assert.match(html, /M-THEORY \+ HOLOGRAPHY · THE BOUNDARY/);
  assert.match(html, /A VOLUME/);
  assert.match(html, /VISUAL: PHYSICS-INSPIRED ANALOGY · NOT A CLAIM ABOUT MODEL INTERNALS/);
  assert.match(source, /YOU ARE THE ENCODER/);
  assert.match(source, /THE BEAUTIFUL WRONG ANSWER/);
  assert.match(source, /AUDIT THE CLAIM/);
  assert.match(source, /ADD A SHARED DICTIONARY/);
  assert.match(preservedLegacy, /Hallucination Horizon/);
  assert.doesNotMatch(html, /SEAL THE BOUNDARY|CODEBOOK BTL-ΔP-2500|YOU NOW KNOW/);
  assert.doesNotMatch(html, /Position RMSE|20\.2°|CIRCULAR TRAP|DISCRIMINATING EXPERIMENT/);
});

test("Conservation server-renders suspicion before any corrected metric", async () => {
  const response = await render("/conservation");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Conservation Landscape[^<]*NOETHER<\/title>/i);
  assert.match(html, /Which one breaks\?/);
  assert.match(html, /No measured result exists in this initial view\./);
  assert.match(html, /LOCK SUSPICION \/ REVEAL TRACE/);
  assert.doesNotMatch(html, /7\.076|1463\.753|MODEL FAILURE \/ QUARANTINED|MEAN POSITION ERROR|MAX ENERGY DRIFT/);
});

test("Mission server-renders one live model and earns telemetry only after launch", async () => {
  const response = await render("/mission");
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /<title>Artemis Live[^<]*NOETHER<\/title>/i);
  assert.match(html, /Live interactive Earth–Moon mission world/);
  assert.match(html, /Parking orbit/);
  assert.match(html, /ONE OBJECT · ONE LIVE MODEL/);
  assert.match(html, /BEGIN THE MISSION · 1×/);
  assert.match(html, /One live model · starts at 1×/);
  assert.doesNotMatch(html, /MODEL TELEMETRY|RESTART WITH A MOON-TRANSFER BURN|−5 m\/s/);
  assert.match(html, /Planar educational Earth–Moon point-mass model/);
  assert.doesNotMatch(html, /actual live mission|certified splashdown/i);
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

  assert.match(page, /<CuriosityWorkbench \/>/);
  assert.match(page, /The Curiosity Engine/);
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
  assert.match(cosmosCss, /@media \(max-height:\s*620px\) and \(min-width:\s*721px\)/);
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
