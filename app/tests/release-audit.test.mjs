import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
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
  assert.ok(relative.includes("public/data/artemis-ii/manifest.json"));
  assert.ok(relative.includes("public/data/pinn/evidence/manifest.v1.json"));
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
