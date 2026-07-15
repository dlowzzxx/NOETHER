import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { DEMO_REHEARSAL, DEMO_TARGET_SECONDS } from "../lib/demo/rehearsal.ts";

const APP_ROOT = fileURLToPath(new URL("..", import.meta.url));
const REPO_ROOT = path.resolve(APP_ROOT, "..");

test("the 2:55 rehearsal maps continuously to real product states and keeps H4a explicit", async () => {
  assert.equal(DEMO_REHEARSAL[0]?.startSecond, 0);
  assert.equal(DEMO_REHEARSAL.at(-1)?.endSecond, DEMO_TARGET_SECONDS);
  assert.ok(DEMO_TARGET_SECONDS < 180, "The planned edit must remain under the three-minute rule.");

  for (const [index, shot] of DEMO_REHEARSAL.entries()) {
    assert.ok(shot.endSecond > shot.startSecond, `${shot.id} has no positive duration.`);
    if (index > 0) {
      assert.equal(shot.startSecond, DEMO_REHEARSAL[index - 1]?.endSecond, `${shot.id} leaves a timeline gap.`);
    }
    assert.doesNotMatch(shot.surface, /video=|bypass|fixture-state/iu);
    assert.ok(shot.anchors.length > 0, `${shot.id} has no real-state anchor.`);
    for (const anchor of shot.anchors) {
      const source = await readFile(path.join(REPO_ROOT, anchor.file), "utf8");
      assert.ok(source.includes(anchor.text), `${shot.id} is missing ${anchor.text} in ${anchor.file}.`);
    }
  }

  const hosted = DEMO_REHEARSAL.filter((shot) => shot.surface === "hosted-mcp");
  assert.equal(hosted.length, 1);
  assert.equal(hosted[0]?.mode, "owner-hosted-trace");
  assert.equal(hosted[0]?.ownerGate, "H4a");
  assert.equal(hosted[0]?.anchors.length, 4);

  for (const shot of DEMO_REHEARSAL.filter((item) => item.surface !== "hosted-mcp")) {
    assert.equal(shot.mode, "real-product");
    assert.equal(shot.ownerGate, null);
  }

  const demo = await readFile(path.join(REPO_ROOT, "DEMO.md"), "utf8");
  const documentedIntervals = [...demo.matchAll(/\|\s*(\d+):(\d+)[^\d\n]+(\d+):(\d+)\s*\|/gu)]
    .map((match) => [Number(match[1]) * 60 + Number(match[2]), Number(match[3]) * 60 + Number(match[4])]);
  assert.deepEqual(
    documentedIntervals,
    DEMO_REHEARSAL.map((shot) => [shot.startSecond, shot.endSecond]),
    "DEMO.md drifted from the executable rehearsal timeline.",
  );
});
