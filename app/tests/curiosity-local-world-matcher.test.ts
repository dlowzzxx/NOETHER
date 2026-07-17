import assert from "node:assert/strict";
import test from "node:test";

import { suggestLocalWorlds } from "../lib/curiosity/local-world-matcher.ts";

test("the owner's Moon question resolves to three materially different checked-in world doors", () => {
  const question = "Why does the moon not fall into the earth?";
  const suggestions = suggestLocalWorlds(question);

  assert.deepEqual(suggestions.map((suggestion) => suggestion.nodeId), [
    "keyword-cannonball-branch",
    "keyword-orbit-branch",
    "keyword-mission-branch",
  ]);
  assert.deepEqual(suggestions.map((suggestion) => suggestion.destination), ["gravity", "orbit", "mission"]);
  for (const suggestion of suggestions) {
    assert.equal(question.slice(suggestion.matchStart, suggestion.matchEnd), suggestion.matchedQuote);
    assert.match(suggestion.detail, /deterministic keyword match—not AI/i);
  }
});

test("model-learning language routes to the adversarial Orbit Lab rather than duplicating orbit doors", () => {
  const suggestions = suggestLocalWorlds("Did my neural network learn gravity or memorize one trajectory?");
  assert.deepEqual(suggestions.map((suggestion) => suggestion.nodeId), ["keyword-orbit-model-branch"]);
});

test("pressure language routes to the bottle world", () => {
  const suggestions = suggestLocalWorlds("Why did my sealed bottle collapse after the drive?");
  assert.deepEqual(suggestions.map((suggestion) => suggestion.nodeId), ["keyword-pressure-branch"]);
});

test("unsupported questions remain unsupported instead of receiving a fake interpretation", () => {
  assert.deepEqual(suggestLocalWorlds("Why do some melodies feel nostalgic?"), []);
});
