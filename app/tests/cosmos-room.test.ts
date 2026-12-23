import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const roomUrl = new URL("../app/cosmos/cosmos-lab.tsx", import.meta.url);
const cssUrl = new URL("../app/cosmos/cosmos.module.css", import.meta.url);
const labUrl = new URL("../app/noether-lab.tsx", import.meta.url);

test("Hallucination Horizon preserves commit-before-reveal and honest evidence", async () => {
  const room = await readFile(roomUrl, "utf8");

  assert.match(room, /MuseumHeader/);
  assert.match(room, /<Director/);
  assert.match(room, /RELEASE THE MEANINGS/);
  assert.match(room, /CORRELATION MASS/);
  assert.match(room, /COMMIT BEFORE REVEAL/);
  assert.match(room, /ASK AGAIN/);
  assert.match(room, /ADD A TEST/);
  assert.match(room, /NEW EVIDENCE/);
  assert.match(room, /TEST CONSTRAINTS/);
  assert.match(room, /STRUCTURAL ANALOGY \/ NOT LITERAL TRANSFORMER PHYSICS/);
  assert.match(room, /A compelling route is not yet a tested explanation\./);
  assert.match(room, /nextHref="\/lab\?demo=orbit-v1&tour=1"/);
  assert.match(room, /\["RELEASE", "DEFLECT", "COMMIT", "DESCEND", "INTERVENE", "HORIZON"\]/);
  assert.match(room, /Planning fixture · deterministic SVG · no live model call/);

  assert.ok(
    room.indexOf("COMMIT BEFORE REVEAL") < room.indexOf("The field selected"),
    "learner commitment must be authored before the revealed route is described",
  );
  assert.doesNotMatch(room, /fetch\(|XMLHttpRequest|WebSocket|https?:\/\//);
  assert.doesNotMatch(room, /radialGradient|linearGradient|feGaussianBlur|<filter/);
});

test("Hallucination Horizon has a stable reduced-motion and reflow path", async () => {
  const [room, css] = await Promise.all([readFile(roomUrl, "utf8"), readFile(cssUrl, "utf8")]);

  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /max-width:\s*720px/);
  assert.match(css, /overflow-y:\s*auto/);
  assert.match(css, /\.mobileControlDock\s*\{\s*display:\s*none/);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.desktopControlDock\s*\{\s*display:\s*none/);
  assert.match(css, /@media \(max-width:\s*720px\)[\s\S]*\.mobileControlDock\s*\{[\s\S]*display:\s*grid/);
  assert.match(css, /@media \(max-width:\s*480px\)[\s\S]*\.controlDock\s*\{\s*grid-template-columns:\s*96px minmax\(0, 1fr\)/);
  assert.ok(
    room.indexOf('data-testid="cosmos-mobile-action"') < room.indexOf('aria-label="Text equivalent for the semantic field"'),
    "the narrow-screen current action must precede the long text equivalent in encounter order",
  );
  assert.ok(
    room.indexOf('data-testid="cosmos-mobile-action"') < room.indexOf('data-testid="cosmos-phenomenon"'),
    "the narrow-screen current action must be reachable before the full causal figure",
  );
  assert.doesNotMatch(css, /(?:linear|radial|conic|repeating-linear|repeating-radial)-gradient\s*\(/i);
  assert.doesNotMatch(css, /box-shadow|text-shadow|backdrop-filter|filter\s*:/i);
});

test("Lab sealed-claim prose conjugates every signature grammatically", async () => {
  const lab = await readFile(labUrl, "utf8");

  assert.match(lab, /closes:\s*"close"/);
  assert.match(lab, /precesses:\s*"precess"/);
  assert.match(lab, /escapes:\s*"escape"/);
  assert.match(lab, /unsure:\s*"do something I am not yet sure about"/);
  assert.match(lab, /SIGNATURE_SUMMARY\[signature\]/);
  assert.doesNotMatch(lab, /I expect the orbit to\s*<b>\{signature\}<\/b>/);
});
