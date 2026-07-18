import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const rootUrl = new URL("../components/workbench/curiosity-workbench.tsx", import.meta.url);
const orbitUrl = new URL("../components/workbench/living-orbit.tsx", import.meta.url);
const mapUrl = new URL("../components/workbench/constellation-map.tsx", import.meta.url);
const pressureUrl = new URL("../components/workbench/pressure-world.tsx", import.meta.url);
const openingUrl = new URL("../components/workbench/bottleneck-opening.tsx", import.meta.url);
const openingCssUrl = new URL("../components/workbench/bottleneck-opening.module.css", import.meta.url);
const launchUrl = new URL("../components/workbench/learning-launch.tsx", import.meta.url);
const mirrorUrl = new URL("../components/workbench/mirror-lab.tsx", import.meta.url);
const mirrorCssUrl = new URL("../components/workbench/mirror-lab.module.css", import.meta.url);
const cssUrl = new URL("../components/workbench/workbench.module.css", import.meta.url);

test("root opens on honest cinema then a deterministic learning-world launcher", async () => {
  const [source, launch] = await Promise.all([readFile(rootUrl, "utf8"), readFile(launchUrl, "utf8")]);
  assert.match(source, /<BottleneckOpening/);
  assert.match(source, /phase === "free" && !mirrorIntent && <LearningLaunch/);
  assert.match(launch, /NOETHER · LEARN BY TESTING/);
  assert.match(launch, /Choose a world\.<br \/>Change one thing\./);
  assert.match(launch, /BEGIN THE FALL/);
  assert.match(launch, /Newton&apos;s Cannonball/);
  assert.match(launch, /Fly Artemis/);
  assert.match(launch, /Catch the broken answer sheet/);
  assert.match(launch, /M-THEORY \+ HOLOGRAPHY/);
  assert.match(launch, /The any-question Question Lab lives inside the NOETHER ChatGPT app/);
  assert.match(launch, /does not pretend a keyword box understands you/);
  assert.doesNotMatch(source, /MuseumShell|RoomThresholds|START THE GUIDED TOUR|confidence/i);
});

test("every direct course visit opens the honest Bottleneck cinema while explicit free play bypasses it", async () => {
  const [root, opening, openingCss] = await Promise.all([
    readFile(rootUrl, "utf8"),
    readFile(openingUrl, "utf8"),
    readFile(openingCssUrl, "utf8"),
  ]);
  assert.doesNotMatch(root, /BOTTLENECK_OPENING_KEY/);
  assert.match(root, /parameters\.get\("free"\) === "1"/);
  assert.match(root, /<BottleneckOpening onEnter=\{enterWorkbench\} onContinueCourse=\{continueCourse\}/);
  assert.match(root, /REPLAY KEYHOLE/);
  assert.match(root, /const continueCourse = \(\) => router\.push\("\/gravity"\)/);
  assert.match(opening, /A model's internal vectors use thousands of dimensions per token—not eleven/);
  assert.match(opening, /No literal valleys\. No gravity wells\./);
  assert.match(opening, /This opening is choreography, not a measurement/);
  assert.match(opening, /SKIP CINEMA · LEARN THE METHOD/);
  assert.match(opening, /START · FIRE ONE SHOT/);
  assert.match(opening, /Apply any question in the Question Lab — ChatGPT app/);
  assert.match(opening, /ACT I RECEIPT · YOU NOW KNOW/);
  assert.match(opening, /durationMs: 19_000/);
  assert.match(opening, /startVisibilitySafeLoop/);
  assert.match(opening, /prefers-reduced-motion: reduce/);
  assert.match(opening, /reducedMotion \? "NEXT SCENE"/);
  assert.match(openingCss, /min-height:\s*44px/);
  assert.doesNotMatch(opening, /string theory explains|transformers are black holes/i);
});

test("the Mirror is demoted to an explicit advanced route and leaks no owner language", async () => {
  const [root, mirror, mirrorCss] = await Promise.all([
    readFile(rootUrl, "utf8"),
    readFile(mirrorUrl, "utf8"),
    readFile(mirrorCssUrl, "utf8"),
  ]);
  assert.match(root, /openMirrorAfterMap \? "mirror" : "map"/);
  assert.match(root, /<MirrorLab/);
  assert.match(root, /parameters\.get\("mode"\) === "mirror"/);
  assert.match(root, /phase === "free" && mirrorIntent/);
  assert.match(mirror, /COMPRESS IT TO ONE SENTENCE/);
  assert.match(mirror, /THE BOTTLE RUN · PREPARED, NOT LIVE AI/);
  assert.doesNotMatch(mirror, /OWNER&apos;S|OWNER’S/i);
  assert.match(mirror, /setPhase\("handoff"\)/);
  assert.match(mirror, />NOW YOURS</);
  assert.match(mirror, /REBUILD FROM THE LINE/);
  assert.match(mirror, /computeMirrorDiff\(graph, reconstruction\)/);
  assert.match(mirror, /mirrorFindings\(graph, reconstruction, diff\)/);
  assert.match(mirror, /Advanced · inspect the complete before\/after audit/);
  assert.match(mirror, /experiment\.disclosure/);
  assert.match(mirror, /transparent local clause rules/);
  assert.match(mirror, /does not prove a causal theory of Transformer hallucination/);
  assert.match(mirrorCss, /min-height:\s*52px/);
  assert.doesNotMatch(mirror, /black hole|gravity well|string theory|AGI mechanism/i);
});

test("root guide is three performed actions, skippable, remembered, and storage-optional", async () => {
  const [root, orbit] = await Promise.all([readFile(rootUrl, "utf8"), readFile(orbitUrl, "utf8")]);
  assert.match(root, /ROOT_TUTORIAL_KEY/);
  assert.match(root, /GUIDED START · \$\{rootGuideStep \+ 1\} \/ 3/);
  assert.match(root, /Move your amber velocity arrow—or start typing/);
  assert.match(root, /Turn the question into a map/);
  assert.match(root, /Choose a branch with PLAY THIS/);
  assert.match(root, /SKIP GUIDE · FREE PLAY/);
  assert.match(root, /window\.localStorage\.setItem\(ROOT_TUTORIAL_KEY, "dismissed"\)/);
  assert.match(root, /catch \{[\s\S]*Guidance never depends on storage availability/);
  assert.match(orbit, /onInteract\?\.\(\)/);
});

test("bottle fixture executes question to map to configured world to measured lineage", async () => {
  const source = await readFile(rootUrl, "utf8");
  assert.match(source, /Why can a sealed bottle change shape after a mountain-to-coast drive\?/);
  assert.match(source, /compileWorldProposal\(proposal, graph\)/);
  assert.match(source, /type: "open_world"/);
  assert.match(source, /pressureProposalForNode\(nodeId\)/);
  assert.match(source, /sourceNodeId: nodeId/);
  assert.match(source, /type: "record_result"/);
  assert.match(source, /sourceNodeIds: \[pressureRun\.sourceNodeId\]/);
  assert.match(source, /How stiff were the bottle walls\?/);
  assert.match(source, /Bottle-wall stiffness and exact deformation remain unmodeled/);
});

test("free play precedes deliberate experiment recording", async () => {
  const [root, pressure] = await Promise.all([readFile(rootUrl, "utf8"), readFile(pressureUrl, "utf8")]);
  assert.match(pressure, /Drag downhill/);
  assert.match(pressure, /Record this change/);
  assert.match(root, /RECORD AN EXPERIMENT/);
  assert.match(root, /I think outside pressure will/);
  assert.match(root, /disabled=\{!prediction\}/);
  assert.ok(root.indexOf("Record this change") < 0, "world owns the optional record action");
  assert.match(root, /YOUR PREDICTION, THEN THE MEASUREMENT/);
  assert.match(root, /INITIAL OUTSIDE/);
  assert.match(root, /FINAL OUTSIDE/);
  assert.match(root, /OBSERVED DIRECTION/);
  assert.match(root, /Separate final-state loading check/);
});

test("living orbit offers direct pointer and equivalent controls", async () => {
  const source = await readFile(orbitUrl, "utf8");
  assert.match(source, /onPointerDown/);
  assert.match(source, /onPointerMove/);
  assert.match(source, /type="range"/);
  assert.match(source, /Nudge velocity left/);
  assert.match(source, /Use the arrow keys to nudge velocity/);
  assert.match(source, /Velocity x is/);
  assert.match(source, />Step</);
  assert.match(source, /visibilitychange/);
  assert.match(source, /prefers-reduced-motion: reduce/);
});

test("map first shows plain branch doors and delays curation until a measurement", async () => {
  const source = await readFile(mapUrl, "utf8");
  assert.match(source, /className=\{styles\.constellationNode\}/);
  assert.match(source, /<button type="button"/);
  assert.match(source, /className=\{styles\.branchDoors\}/);
  assert.match(source, />PLAY THIS</);
  assert.match(source, /curationUnlocked/);
  assert.match(source, /Pin, edit, and reject unlock after your first measurement/);
  assert.match(source, />Edit</);
  assert.match(source, /selected\.rejected \? "Rejected" : "Reject"/);
  assert.match(source, /SIMULATION RESULT/);
  assert.match(source, /aria-pressed=/);
  assert.match(source, /Pinned\. /);
  assert.match(source, /Rejected\./);
});

test("arbitrary questions keep an honest learner-authored branch path", async () => {
  const [root, map] = await Promise.all([readFile(rootUrl, "utf8"), readFile(mapUrl, "utf8")]);
  assert.match(map, /Add my own branch/);
  assert.match(map, /Add in my words/);
  assert.match(map, /validated live GPT configuration/);
  assert.match(map, /No prepared branch matched this question/);
  assert.match(map, /GPT-5\.6 proposes branches when NOETHER runs inside ChatGPT/);
  assert.match(map, /This local app has no live model, so it will not pretend/);
  assert.match(map, /data-spotlight=\{hasOnlyQuestion\}/);
  assert.match(root, /type: "capture_source"/);
  assert.match(root, /actor: "learner"/);
  assert.match(root, /NOETHER has not treated it as an AI claim or a measured result/);
});

test("local keyword matches are labeled non-AI and open real checked-in worlds", async () => {
  const [root, map] = await Promise.all([readFile(rootUrl, "utf8"), readFile(mapUrl, "utf8")]);
  assert.match(root, /suggestLocalWorlds\(question\)/);
  assert.match(root, /actor: "engine"/);
  assert.match(root, /keyword-pressure-branch/);
  assert.match(root, /keyword-mission-branch/);
  assert.match(root, /keyword-cannonball-branch/);
  assert.match(root, /keyword-orbit-model-branch/);
  assert.match(root, /firstRunnableNodeId\(nextGraph\)/);
  assert.match(map, /LOCAL KEYWORD MATCH · NOT AI/);
  assert.match(map, /No model generated or interpreted them/);
  assert.match(map, /Play this Moon-flight experiment/);
  assert.match(map, /Play Newton's Cannonball/);
  assert.match(map, /Play this orbit experiment/);
});

test("fixture buttons disclose that their maps are prepared worked examples", async () => {
  const source = await readFile(rootUrl, "utf8");
  assert.match(source, /Worked examples with prepared maps/);
  assert.match(source, /PREPARED MAP/);
});

test("Moon and prior-PINN examples expose honestly labeled checked-in world branches", async () => {
  const [root, map] = await Promise.all([readFile(rootUrl, "utf8"), readFile(mapUrl, "utf8")]);
  assert.match(root, /isMission \? "mission-branch" : "orbit-branch"/);
  assert.match(root, /nodeId === "mission-branch"/);
  assert.match(root, /"orbit-branch", "keyword-cannonball-branch", "keyword-orbit-branch", "keyword-orbit-model-branch"/);
  assert.match(root, /actor: "source"/);
  assert.match(root, /router\.push\(`\/mission\/custom\?\$\{parameters\.toString\(\)\}`\)/);
  assert.match(root, /nominalDeltaVMps \+ launch\.config\.deltaVBranchMps/);
  assert.match(root, /source: nodeId/);
  assert.match(root, /router\.push\(nodeId === "keyword-cannonball-branch" \? "\/gravity" : "\/orbit"\)/);
  assert.match(map, /CHECKED-IN WORLD BRANCH/);
  assert.match(map, /Open checked-in Artemis world/);
  assert.match(map, /Open checked-in Orbit Lab/);
});

test("prediction dialog traps focus, closes on Escape, and restores its trigger", async () => {
  const source = await readFile(rootUrl, "utf8");
  assert.match(source, /firstPredictionRef\.current\?\.focus/);
  assert.match(source, /event\.key === "Escape"/);
  assert.match(source, /event\.key !== "Tab"/);
  assert.match(source, /experimentTriggerRef\.current\?\.focus/);
  assert.match(source, /aria-modal="true"/);
});

test("workbench reflows and reduced motion preserves functional surfaces", async () => {
  const css = await readFile(cssUrl, "utf8");
  assert.match(css, /max-width: 820px/);
  assert.match(css, /max-width: 460px/);
  assert.match(css, /prefers-reduced-motion: reduce/);
  assert.match(css, /overflow-y: auto/);
  assert.match(css, /--inspector-width/);
  assert.match(css, /min-height: 44px/);
  assert.doesNotMatch(css, /\.workbenchHeader nav \{ display: none/);
  assert.doesNotMatch(css, /(?:linear|radial|conic)-gradient\s*\(/i);
  assert.doesNotMatch(css, /backdrop-filter|box-shadow|text-shadow/i);
});
