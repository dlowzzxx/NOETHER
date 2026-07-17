import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir, stat } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const APP_ROOT = fileURLToPath(new URL("..", import.meta.url));
const REPO_ROOT = path.resolve(APP_ROOT, "..");
const SKIP_DIRECTORIES = new Set(["node_modules", "dist", ".next", ".wrangler", ".git"]);

async function filesBelow(root) {
  const entries = await readdir(root, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const absolute = path.join(root, entry.name);
    if (entry.isDirectory() && SKIP_DIRECTORIES.has(entry.name)) return [];
    return entry.isDirectory() ? filesBelow(absolute) : [absolute];
  }));
  return nested.flat();
}

async function textFilesBelow(root) {
  const files = await filesBelow(root);
  return files.filter((file) => /\.(?:css|html|js|mjs|ts|tsx)$/iu.test(file));
}

test("shipped public assets contain no legacy music or unexplained executable media", async () => {
  const files = await filesBelow(path.join(APP_ROOT, "public"));
  const relative = files.map((file) => path.relative(APP_ROOT, file).replaceAll("\\", "/"));
  assert.equal(relative.some((file) => /interstellar|notimeforcaution/iu.test(file)), false);
  assert.equal(relative.some((file) => /\.(?:mp3|wav|m4a|aac|ogg|flac|mp4|mov|webm)$/iu.test(file)), false);
  assert.ok(relative.includes("public/favicon.svg"));
  assert.ok(relative.includes("public/og.png"));
  assert.ok(relative.includes("public/data/artemis-ii/manifest.json"));
  assert.ok(relative.includes("public/data/pinn/evidence/manifest.v1.json"));

  const socialCard = await readFile(path.join(APP_ROOT, "public", "og.png"));
  assert.equal(
    createHash("sha256").update(socialCard).digest("hex"),
    "df76fc5d17258828e5b46de3a2849a2fb10ac4d4af2f65e4241bb655add15dc3",
  );
});

test("runtime UI sources contain no remote asset loader, analytics, unsafe HTML, or credential relay", async () => {
  const sourceRoots = [
    path.join(APP_ROOT, "app"),
    path.join(APP_ROOT, "components"),
    path.join(APP_ROOT, "worker"),
    path.join(REPO_ROOT, "mcp"),
  ];
  const files = (await Promise.all(sourceRoots.map(textFilesBelow))).flat()
    .filter((file) => !file.includes(`${path.sep}tests${path.sep}`));
  const forbidden = /fonts\.googleapis|vercel\/analytics|google-analytics|posthog|segment\.com|sentry\.io|dangerouslySetInnerHTML|insertAdjacentHTML|document\.cookie|ChatGPT[^\n]{0,80}cookie|fetch\s*\(\s*["'`]https?:\/\/|url\s*\(\s*["']?https?:\/\//iu;
  for (const file of files) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(source, forbidden, path.relative(REPO_ROOT, file));
  }
});

test("tracked source contains no plausible secret material", async () => {
  const roots = [
    path.join(APP_ROOT, "app"),
    path.join(APP_ROOT, "components"),
    path.join(APP_ROOT, "lib"),
    path.join(APP_ROOT, "worker"),
    path.join(REPO_ROOT, "mcp"),
  ];
  const files = (await Promise.all(roots.map(textFilesBelow))).flat()
    .filter((file) => !file.includes("package-lock"));
  const secret = /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}|OPENAI_API_KEY\s*=\s*[^#\s]|(?:session|access|refresh)[_-]?token\s*[:=]\s*["'][^"']{12,}/u;
  for (const file of files) {
    const source = await readFile(file, "utf8");
    assert.doesNotMatch(source, secret, path.relative(REPO_ROOT, file));
  }
});

test("production dependency surface contains no analytics package", async () => {
  const packageJson = JSON.parse(await readFile(path.join(APP_ROOT, "package.json"), "utf8"));
  const dependencyNames = Object.keys(packageJson.dependencies ?? {});
  assert.equal(dependencyNames.some((name) => /analytics|posthog|segment|sentry|mixpanel/iu.test(name)), false);
});

test("museum drawers expose a modal keyboard and focus-restoration contract", async () => {
  const [shell, provenance] = await Promise.all([
    readFile(path.join(APP_ROOT, "components", "museum", "museum-shell.tsx"), "utf8"),
    readFile(path.join(APP_ROOT, "components", "museum", "provenance-drawer.tsx"), "utf8"),
  ]);

  assert.match(shell, /aria-controls="museum-map-drawer"/u);
  assert.match(shell, /aria-controls="museum-provenance-drawer"/u);
  assert.match(shell, /aria-haspopup="dialog"/u);
  assert.match(shell, /aria-modal="true"/u);
  assert.match(shell, /event\.key === "Escape"/u);
  assert.match(shell, /event\.key !== "Tab"/u);
  assert.match(shell, /mapButtonRef\.current\?\.focus/u);
  assert.match(shell, /provenanceButtonRef\.current\?\.focus/u);
  assert.match(provenance, /role="dialog"/u);
  assert.match(provenance, /aria-modal="true"/u);
});

test("literal product links resolve only to shipped routes and in-page anchors", async () => {
  const sourceRoots = [path.join(APP_ROOT, "app"), path.join(APP_ROOT, "components")];
  const files = (await Promise.all(sourceRoots.map(textFilesBelow))).flat()
    .filter((file) => file.endsWith(".tsx"));
  const source = (await Promise.all(files.map((file) => readFile(file, "utf8")))).join("\n");
  const literalLinks = [
    ...source.matchAll(/(?:href|nextHref)\s*=\s*["'`]([^"'`]+)["'`]/gu),
    ...source.matchAll(/\bhref\s*:\s*["'`]([^"'`]+)["'`]/gu),
  ].map((match) => match[1]);
  const shippedRoutes = new Set([
    "/", "/cosmos", "/lab", "/conservation", "/gravity", "/gravity/light", "/mission", "/mission/custom", "/museum", "/orbit",
  ]);

  assert.ok(literalLinks.length >= 14, "Expected the complete museum route surface to be audited.");
  for (const href of literalLinks) {
    if (href.startsWith("#")) {
      const id = href.slice(1);
      assert.match(source, new RegExp(`id=["']${id}["']`, "u"), `Missing in-page target ${href}`);
      continue;
    }
    const url = new URL(href, "https://noether.local");
    if (url.pathname.startsWith("/data/")) {
      const asset = path.join(APP_ROOT, "public", url.pathname.slice(1));
      await assert.doesNotReject(() => stat(asset), `Missing shipped evidence asset: ${href}`);
      continue;
    }
    assert.ok(shippedRoutes.has(url.pathname), `Unshipped internal route: ${href}`);
  }
});

test("production executable assets remain inside the release performance budget", async () => {
  const clientRoot = path.join(APP_ROOT, "dist", "client");
  const files = await filesBelow(clientRoot);
  const executable = files.filter((file) => /\.(?:js|css)$/iu.test(file));
  assert.ok(executable.length > 0, "Production build emitted no executable client assets.");

  for (const file of executable) {
    const bytes = (await stat(file)).size;
    const limit = file.endsWith(".css") ? 96 * 1024 : 256 * 1024;
    assert.ok(bytes <= limit, `${path.relative(clientRoot, file)} is ${bytes} bytes; budget is ${limit}.`);
  }
});
