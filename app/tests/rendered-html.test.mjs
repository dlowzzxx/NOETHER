import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the NOETHER learning instrument", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>NOETHER[^<]*turn intuition into an experiment<\/title>/i);
  assert.match(html, /Do not answer it yet\./);
  assert.match(html, /eccentric orbit dataset/);
  assert.match(html, /Learner[^<]*frozen source/);
  assert.match(html, /GPT proposal/);
  assert.match(html, /Canonical planning fixture/);
  assert.match(html, /Belief replay/);
  assert.doesNotMatch(html, /Your site is taking shape|Codex is working|react-loading-skeleton|codex-preview/i);
});

test("removes the starter identity and preserves the M0 authority boundary", async () => {
  const [page, lab, css, layout, packageJson, hosting, envExample] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/noether-lab.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
    readFile(new URL("../.openai/hosting.json", import.meta.url), "utf8"),
    readFile(new URL("../.env.example", import.meta.url), "utf8"),
  ]);

  assert.match(page, /<NoetherLab \/>/);
  assert.match(lab, /createSession|transitionSession|runExperiment/);
  assert.match(lab, /Evidence absent/);
  assert.match(lab, /Open the radial range/);
  assert.match(lab, /Change the semantic class, not the tuning knob/);
  assert.match(layout, /applicationName:\s*"NOETHER"/);
  assert.match(layout, /@fontsource-variable\/newsreader/);
  assert.match(layout, /@fontsource-variable\/ibm-plex-sans/);
  assert.match(layout, /@fontsource\/ibm-plex-mono/);
  assert.match(packageJson, /"name": "noether-learning-instrument"/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton|drizzle|starter/i);
  const hostingConfig = JSON.parse(hosting);
  assert.match(hostingConfig.project_id, /^appgprj_/);
  assert.equal(hostingConfig.d1, null);
  assert.equal(hostingConfig.r2, null);
  assert.match(envExample, /requires no secrets/i);

  assert.match(css, /height:\s*100svh/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /@media \(max-width:\s*720px\)/);
  assert.doesNotMatch(css, /(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/i);
  assert.doesNotMatch(css, /box-shadow|text-shadow/i);
  const declarationsOutsideTokens = css.replace(/:root\s*\{[\s\S]*?\}/, "");
  assert.doesNotMatch(declarationsOutsideTokens, /#[\da-f]{3,8}|rgba?\(|hsla?\(/i);
  assert.doesNotMatch(declarationsOutsideTokens, /border-radius:\s*(?:-?\d|[a-z-]+%)/i);
  assert.doesNotMatch(declarationsOutsideTokens, /font-family:\s*["']/i);

  await assert.rejects(access(new URL("../app/_sites-preview/SkeletonPreview.tsx", import.meta.url)));
  await assert.rejects(access(new URL("../public/file.svg", import.meta.url)));
  await assert.rejects(access(new URL("../db/index.ts", import.meta.url)));
});
