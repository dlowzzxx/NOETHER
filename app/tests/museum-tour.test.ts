import assert from "node:assert/strict";
import test from "node:test";
import {
  EMPTY_TOUR_STATE,
  completeTourRoom,
  decodeTourState,
  encodeTourState,
  nextTourHref,
  parseTourState,
  startTour,
} from "../lib/tour/state.ts";

test("museum tour persists only route progress", () => {
  const afterCosmos = completeTourRoom(startTour(), "cosmos");
  const encoded = encodeTourState(afterCosmos);
  assert.deepEqual(JSON.parse(encoded), {
    tourStep: 1,
    completedRoomIds: ["cosmos"],
  });
  assert.equal(nextTourHref(afterCosmos), "/lab?tour=1");
  assert.doesNotMatch(encoded, /prediction|verdict|model|experiment|ast|utterance/i);
});

test("museum tour rejects scientific and unknown cross-route state", () => {
  assert.deepEqual(
    parseTourState({ tourStep: 2, completedRoomIds: ["cosmos"], prediction: "closes" }),
    EMPTY_TOUR_STATE,
  );
  assert.deepEqual(
    decodeTourState('{"tourStep":2,"completedRoomIds":["cosmos"],"verdict":"pass"}'),
    EMPTY_TOUR_STATE,
  );
  assert.deepEqual(
    parseTourState({ tourStep: 1, completedRoomIds: ["unknown-room"] }),
    EMPTY_TOUR_STATE,
  );
});

test("museum tour finishes at a non-scientific lobby receipt", () => {
  const complete = ["cosmos", "lab", "conservation", "mission"].reduce(
    (state, room) => completeTourRoom(state, room as "cosmos" | "lab" | "conservation" | "mission"),
    startTour(),
  );
  assert.equal(nextTourHref(complete), "/?tour=result");
  assert.deepEqual(complete.completedRoomIds, ["cosmos", "lab", "conservation", "mission"]);
});
