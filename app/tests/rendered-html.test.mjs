import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import test from "node:test";

let worker;
async function render(pathname = "/") {
  worker ??= (await import(new URL("../dist/server/index.js", import.meta.url).href)).default;
  return worker.fetch(
    new Request(`http://localhost${pathname}`, { headers: { accept: "text/html" }, redirect: "manual" }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}
const headings = (html) => [...html.matchAll(/<h1[^>]*>(.*?)<\/h1>/gsu)].map((match) => match[1].replace(/<[^>]+>|<!-- -->/gu, ""));

const PAGES = [
  ["/gravity/light", "Fly into a black hole", "Fly in"],
  ["/mission", "Fly Artemis around the Moon", "Start the mission"],
  ["/mission/custom", "Build a Moon flight", "Fly this plan"],
  ["/gravity", "Fire sideways", "Fire"],
  ["/cosmos", "A region of space", "Next: "],
  ["/orbit", "Two AIs learn gravity", null],
  ["/orbit?view=case", "The AI looked wrong. The answer sheet was worse.", "Test it yourself"],
  ["/orbit?view=instrument", null, "Play the orbit"],
  ["/conservation", "First, a fair test", "Now the test that blamed it"],
  ["/lab", "Change the rule of gravity", "Launch both"],
  ["/symmetry", "Every symmetry keeps something constant", "Launch again"],
];

for (const [path, heading, action] of PAGES) {
  test(`${path} opens straight into its world`, async () => {
    const response = await render(path);
    assert.equal(response.status, 200);
    const html = await response.text();
    assert.equal(headings(html).length, 1, "one main heading");
    if (heading) assert.equal(headings(html)[0], heading);
    assert.match(html, /class="stage"/u);
    assert.match(html, />All worlds</u);
    const main = [...html.matchAll(/class="(?:button )?main"[^>]*>([^<]*)</gu)].map((match) => match[1]);
    assert.equal(main.length, 1, "one main button");
    if (action) assert.equal(main[0], action);
    // Results have to be earned by running something, never shown up front.
    assert.doesNotMatch(html, /1,463\.8 km<|20\.2°/u);
  });
}

test("the home page links to every world and has a picture for each", async () => {
  const html = await (await render()).text();
  assert.match(html, /<title>Noether<\/title>/u);
  assert.match(html, /property="og:image" content="https:\/\/noether-intuition-lab\.aanisakrasniqi\.chatgpt\.site\/og-black-hole-v2\.png"/u);
  const worlds = [...(await readFile(new URL("../lib/worlds.ts", import.meta.url), "utf8")).matchAll(/id: "([^"]+)", href: "([^"]+)"/gu)];
  assert.equal(worlds.length, 9);
  for (const [, id, href] of worlds) {
    assert.ok(html.includes(`href="${href}"`), href);
    assert.ok(html.includes(`/worlds/${id}.jpg`), id);
    await assert.doesNotReject(access(new URL(`../public/worlds/${id}.jpg`, import.meta.url)), id);
  }
});

test("older links still lead somewhere", async () => {
  for (const [from, to] of [["/museum", "/"]]) {
    const response = await render(from);
    assert.ok(response.status >= 300 && response.status < 400, `${from}: ${response.status}`);
    const target = new URL(response.headers.get("location"), "http://localhost");
    assert.equal(target.pathname + target.search, to);
  }
});

test("the interface is written in plain sentences, with no all-capitals labels", async () => {
  const root = new URL("../", import.meta.url);
  const files = (await Promise.all(["app", "components"].map((folder) => readdir(new URL(folder, root), { recursive: true }).then((names) => names.map((name) => `${folder}/${name.replaceAll("\\", "/")}`))))).flat().filter((name) => name.endsWith(".tsx"));
  assert.ok(files.length > 20);
  for (const file of files) {
    const source = await readFile(new URL(file, root), "utf8");
    const shouting = [...source.matchAll(/["'`>]([^"'`<>{}\n]*\b[A-Z]{4,} [A-Z]{2,}\b[^"'`<>{}\n]*)["'`<]/gu)].map((match) => match[1]);
    assert.deepEqual(shouting, [], file);
  }
});

test("project settings that keep the site running stay in place", async () => {
  const read = (name) => readFile(new URL(`../${name}`, import.meta.url), "utf8");
  const [packageJson, worker, hosting, envExample, gitignore] = await Promise.all(["package.json", "scripts/start-production-worker.mjs", ".openai/hosting.json", ".env.example", ".gitignore"].map(read));
  const settings = JSON.parse(packageJson);
  assert.equal(settings.name, "noether-learning-instrument");
  assert.match(settings.scripts.dev, /vinext dev --hostname 127\.0\.0\.1/u);
  assert.equal(settings.devDependencies["@cloudflare/vite-plugin"], "1.45.0");
  assert.equal(settings.devDependencies.vite, "8.1.4");
  assert.equal(settings.devDependencies.wrangler, "4.111.0");
  assert.match(settings.overrides["@babel/core"], /^\^7\.29\.7$/u);
  assert.match(settings.overrides["js-yaml"], /^\^4\.3\.0$/u);
  assert.match(settings.overrides.postcss, /^\^8\.5\.10$/u);
  assert.match(worker, /"--persist-to", "\.wrangler\/production-state"/u);
  assert.match(worker, /CLOUDFLARE_CF_FETCH_ENABLED:\s*"false"/u);
  assert.match(worker, /"--config", "wrangler\.runtime\.json"/u);
  assert.doesNotMatch(worker, /"--persist-to",\s*"dist\//u);
  assert.match(gitignore, /^\/wrangler\.runtime\.json$/mu);
  const host = JSON.parse(hosting);
  assert.match(host.project_id, /^appgprj_/u);
  assert.equal(host.d1, null);
  assert.equal(host.r2, null);
  assert.match(envExample, /requires no secrets/iu);
});
