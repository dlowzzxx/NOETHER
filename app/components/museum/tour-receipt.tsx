"use client";

import { useSyncExternalStore } from "react";
import {
  EMPTY_TOUR_STATE,
  TOUR_ROOM_ORDER,
  TOUR_STORAGE_KEY,
  TOUR_STATE_EVENT,
  decodeTourState,
  type MuseumTourState,
} from "@/lib/tour/state";

const ROOM_CONTRASTS = [
  ["COSMOS", "A repeated answer gained pull without gaining evidence."],
  ["LAB", "A coherent model failed a benchmark; a clean test first hid the difference."],
  ["CONSERVATION", "Model error, reference error, and invalid domain became separate suspects."],
  ["MISSION", "A small burn branched under one fixed law and one named reference."],
] as const;

function subscribeToTourState(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(TOUR_STATE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(TOUR_STATE_EVENT, onStoreChange);
  };
}

function receiptSnapshot() {
  if (new URLSearchParams(window.location.search).get("tour") !== "result") return null;
  return window.sessionStorage.getItem(TOUR_STORAGE_KEY);
}

export function TourReceipt() {
  const rawTour = useSyncExternalStore(subscribeToTourState, receiptSnapshot, () => null);
  const tour: MuseumTourState = rawTour ? decodeTourState(rawTour) : EMPTY_TOUR_STATE;

  if (tour.completedRoomIds.length !== TOUR_ROOM_ORDER.length) return null;

  return (
    <aside className="tour-receipt" aria-labelledby="tour-receipt-title">
      <span>GUIDED TOUR / COMPLETE</span>
      <h2 id="tour-receipt-title">You made the machine wait for your prediction.</h2>
      <p>No mastery score. This receipt records the four contrasts you practiced—not whether your guesses were right.</p>
      <ol>
        {ROOM_CONTRASTS.map(([room, contrast]) => (
          <li key={room}><b>{room}</b><span>{contrast}</span></li>
        ))}
      </ol>
      <button type="button" onClick={() => {
        window.sessionStorage.removeItem(TOUR_STORAGE_KEY);
        window.history.replaceState(null, "", "/");
        window.dispatchEvent(new Event(TOUR_STATE_EVENT));
      }}>
        RETURN TO THE MUSEUM MAP
      </button>
    </aside>
  );
}
