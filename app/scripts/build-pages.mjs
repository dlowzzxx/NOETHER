// Builds the site as plain files for GitHub Pages, into pages-site/.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = `${root}pages-site`, built = `${root}dist/client`;
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "/NOETHER";
const origin = process.env.NEXT_PUBLIC_SITE_ORIGIN ?? "https://dlowzzxx.github.io";

execFileSync(process.execPath, [`${root}node_modules/vinext/dist/cli.js`, "build"], {
  cwd: root, stdio: "inherit", env: { ...process.env, NOETHER_STATIC: "1", NEXT_PUBLIC_BASE_PATH: base, NEXT_PUBLIC_SITE_ORIGIN: origin },
});
rmSync(out, { recursive: true, force: true });
cpSync(built, out, { recursive: true });
// Without this, GitHub hides files whose names start with an underscore.
writeFileSync(`${out}/.nojekyll`, "");

const pages = ["", "gravity", "gravity/light", "mission", "mission/custom", "cosmos", "orbit", "orbit/case", "orbit/test", "conservation", "lab", "symmetry"];
// vinext's own export asks for each page without the /NOETHER prefix and gets "not found", so ask the built site here.
const { default: site } = await import(pathToFileURL(`${root}dist/server/index.js`).href);
async function save(address, file) {
  const reply = await site.fetch(
    new Request(`${origin}${base}/${address}`, { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  if (reply.status !== 200) throw new Error(`/${address} answered ${reply.status}`);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, await reply.text());
}
for (const page of pages) await save(page && `${page}/`, `${out}/${page ? `${page}/` : ""}index.html`);
writeFileSync(`${out}/404.html`, `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Page not found</title>
<style>:root{color-scheme:light dark}body{font:1.1rem system-ui;max-width:30rem;margin:20vh auto;padding:0 1.5rem}</style>
<h1>This page does not exist</h1><p><a href="${base}/">Go to all worlds</a></p></html>
`);

for (const page of pages) {
  const file = `${out}/${page ? `${page}/` : ""}index.html`;
  for (const [, link] of readFileSync(file, "utf8").matchAll(/(?:href|src)="(\/[^"#?]*)/gu)) {
    if (!link.startsWith(`${base}/`)) throw new Error(`/${page} links outside ${base}: ${link}`);
    const target = `${out}${link.slice(base.length)}`;
    if (!existsSync(target.endsWith("/") ? `${target}index.html` : target)) throw new Error(`/${page} links to a missing file: ${link}`);
  }
}
console.log(`GitHub Pages site ready: ${pages.length} pages, every link checked.`);
process.exit(0);
