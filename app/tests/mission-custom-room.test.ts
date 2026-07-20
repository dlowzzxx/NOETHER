import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const pageUrl = new URL("../app/mission/custom/page.tsx", import.meta.url);
const labUrl = new URL("../app/mission/custom/custom-mission-lab.tsx", import.meta.url);
const canvasUrl = new URL("../app/mission/custom/custom-mission-canvas.tsx", import.meta.url);
const guidedLabUrl = new URL("../app/mission/mission-lab.tsx", import.meta.url);
const cssUrl = new URL("../app/mission/mission.module.css", import.meta.url);

test("custom mission defaults to a useful plan and strictly accepts Curiosity Map query controls", async () => {
  const [page, lab] = await Promise.all([
    readFile(pageUrl, "utf8"),
    readFile(labUrl, "utf8"),
  ]);

  assert.match(lab, /ignitionDelayMinutes:\s*90/u);
  assert.match(lab, /burnDeltaVMps:\s*3_155/u);
  assert.match(page, /params\.ignition/u);
  assert.match(page, /params\.dv/u);
  assert.match(page, /\^\\d\{1,4\}\$/u);
  assert.match(page, /CUSTOM_MISSION_LIMITS\.ignitionDelayMinutes/u);
  assert.match(page, /CUSTOM_MISSION_LIMITS\.burnDeltaVMps/u);
  assert.match(page, /params\.source === "mission-branch"/u);
  assert.match(lab, /FROM CURIOSITY MAP/u);
});

test("the custom lab is a live builder: every edit auto-seals and previews through the session machine", async () => {
  const lab = await readFile(labUrl, "utf8");

  const sealIndex = lab.indexOf('type: "SEAL_COMMITMENT"');
  const authorizeIndex = lab.indexOf("AUTHORIZE_PREVIEW");
  const simulateIndex = lab.indexOf("simulateCustomMissionPreview(sealed.plan)");
  assert.ok(sealIndex >= 0 && authorizeIndex > sealIndex && simulateIndex > authorizeIndex);
  assert.match(lab, /advanceToPreview/u);
  assert.match(lab, /NEARBY FUTURES · −5 \/ EXACT \/ \+5/u);
  assert.match(lab, /FLY THIS PLAN/u);
  assert.match(lab, /createCustomMissionRuntime\(receipt\.plan\)/u);
  assert.match(lab, /previewVisible = session\.activePreview !== null/u);
  assert.match(lab, /setPreview\(null\)/u);
  assert.doesNotMatch(lab, /isCorrect|modelVerdict|celebrat|congrat|you were right/iu);
});

test("plan editing hides evidence and completed retries expose only one changed control", async () => {
  const lab = await readFile(labUrl, "utf8");

  assert.match(lab, /type: "EDIT_PLAN"/u);
  assert.match(lab, /setPreview\(null\);[^]*?setFlight\(null\);|setFlight\(null\);[^]*?advanceToPreview/u);
  assert.match(lab, /RETRY: CHANGE EXACTLY ONE CONTROL/u);
  assert.match(lab, /type: "RETRY_CHANGE_ONE_THING"/u);
  assert.match(lab, /retryPlan\(receipt\.plan, retryField, retryValue\)/u);
  assert.match(lab, /plan\.ignitionDelayMinutes === receipt\.plan\.ignitionDelayMinutes/u);
  assert.match(lab, /plan\.burnDeltaVMps === receipt\.plan\.burnDeltaVMps/u);
});

test("the exact flight remains playable with live time controls and a semantic receipt", async () => {
  const lab = await readFile(labUrl, "utf8");

  assert.match(lab, /requestAnimationFrame/u);
  assert.match(lab, /advanceCustomMission/u);
  assert.match(lab, /stepCustomMission/u);
  assert.match(lab, /PAUSE/u);
  assert.match(lab, /STEP/u);
  assert.match(lab, /10_000/u);
  assert.match(lab, /receipt\.receiptId/u);
  assert.match(lab, /Attempt \{session\.attempt\}/u);
  assert.match(lab, /id="custom-mission-semantic-state"/u);
  assert.doesNotMatch(
    lab,
    /aria-live="polite"[^]*formatClock\(runtime\.state\.elapsedSeconds\)/iu,
  );
});

test("the custom world is explicit about scope and teaches its camera", async () => {
  const [lab, canvas, guidedLab] = await Promise.all([
    readFile(labUrl, "utf8"),
    readFile(canvasUrl, "utf8"),
    readFile(guidedLabUrl, "utf8"),
  ]);

  assert.match(lab, /2D EDUCATIONAL EARTH–MOON MODEL/u);
  assert.match(lab, /NOT NASA TELEMETRY/u);
  assert.match(lab, /Δv means the one-time change in speed/u);
  assert.match(lab, /DRAG \/ PINCH/u);
  assert.match(lab, /F FIT · O ORION · E EARTH · M MOON/u);
  assert.match(canvas, /onPointerDown/u);
  assert.match(canvas, /onWheel/u);
  assert.match(canvas, /ArrowLeft/u);
  assert.match(guidedLab, /href="\/mission\/custom"/u);
  assert.match(lab, /href="\/mission"/u);
  assert.doesNotMatch(lab, /NASA DATA|fetch\s*\(|actual mission|certified/iu);
});

test("Flight Forge stays world-dominant, touchable, responsive, and reduced-motion safe", async () => {
  const css = await readFile(cssUrl, "utf8");

  assert.match(css, /\.customShell\s*\{[^]*?height:\s*100svh/u);
  assert.match(css, /\.customWorld\s*\{/u);
  assert.match(css, /\.customWorkbench\s*\{/u);
  assert.match(css, /\.customEvidenceRail\s*\{/u);
  assert.match(css, /\.customFlightControls\s*\{/u);
  assert.match(css, /@media \(max-width: 760px\)/u);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/u);
  assert.match(css, /min-height:\s*44px/u);
  assert.doesNotMatch(css, /url\s*\(|fonts\.googleapis/iu);
});
