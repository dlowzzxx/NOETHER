"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import {
  TOUR_STORAGE_KEY,
  TOUR_STATE_EVENT,
  completeTourRoom,
  decodeTourState,
  encodeTourState,
  type TourRoomId,
} from "@/lib/tour/state";

function subscribeToTourState(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(TOUR_STATE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(TOUR_STATE_EVENT, onStoreChange);
  };
}

function guidedTourSnapshot() {
  return new URLSearchParams(window.location.search).get("tour") === "1"
    || window.sessionStorage.getItem(TOUR_STORAGE_KEY) !== null;
}

function withoutTourMarker(href: string) {
  const url = new URL(href, "https://noether.local");
  url.searchParams.delete("tour");
  return `${url.pathname}${url.search}${url.hash}`;
}

export function RoomExit({
  roomId,
  bridge,
  nextHref,
  nextLabel,
}: Readonly<{
  roomId: TourRoomId;
  bridge: string;
  nextHref: string;
  nextLabel: string;
}>) {
  const guided = useSyncExternalStore(subscribeToTourState, guidedTourSnapshot, () => false);

  const recordProgress = () => {
    if (!guided) return;
    const current = decodeTourState(window.sessionStorage.getItem(TOUR_STORAGE_KEY));
    window.sessionStorage.setItem(
      TOUR_STORAGE_KEY,
      encodeTourState(completeTourRoom(current, roomId)),
    );
    window.dispatchEvent(new Event(TOUR_STATE_EVENT));
  };

  return (
    <section className="museum-room-exit" aria-label="Room conclusion">
      <p>{bridge}</p>
      <Link href={guided ? nextHref : withoutTourMarker(nextHref)} onClick={recordProgress}>
        {nextLabel} <span>→</span>
      </Link>
    </section>
  );
}
