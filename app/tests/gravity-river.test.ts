import assert from "node:assert/strict";
import test from "node:test";

import { drift, riverSpeed, sendFlash } from "../lib/gravity/river.ts";

test("the river runs at light speed exactly at the horizon", () => {
  assert.equal(riverSpeed(1), 1);
  assert.ok(riverSpeed(1.2) < 1 && riverSpeed(.8) > 1);
});

test("a free fall keeps pace with the river and ends at the centre in a finite time", () => {
  const speed = (drift(3, 0) - drift(3, 1e-5)) / 1e-5;
  assert.ok(Math.abs(speed - riverSpeed(3)) < 1e-4);
  assert.equal(drift(1, 2 / 3 + 1e-9), 0);
});

test("a flash inside the horizon never gets out: every ray ends at the centre", () => {
  const flash = sendFlash([.62, 0, 0], 300, 1.2, 40);
  assert.equal(flash.fallen, 300);
  for (const frame of flash.frames) for (let i = 0; i < frame.length; i += 3) assert.ok(Math.hypot(frame[i]!, frame[i + 1]!, frame[i + 2]!) < .6201);
  assert.ok(flash.energyError < 2e-3, String(flash.energyError));
});

test("a flash outside splits: light sent outward gets away, light sent inward is lost", () => {
  const flash = sendFlash([2.2, 0, 0], 300, 9, 60);
  assert.ok(flash.escaped > 60 && flash.fallen > 60, `${flash.escaped} escaped, ${flash.fallen} fell in`);
  const last = flash.frames.at(-1)!;
  let farthest = 0;
  for (let i = 0; i < last.length; i += 3) farthest = Math.max(farthest, Math.hypot(last[i]!, last[i + 1]!, last[i + 2]!));
  assert.ok(farthest > 5);
  assert.ok(flash.energyError < 2e-3, String(flash.energyError));
});
