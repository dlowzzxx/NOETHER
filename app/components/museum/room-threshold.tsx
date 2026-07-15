"use client";

import Link from "next/link";
import { useState } from "react";
import { TOUR_STATE_EVENT, TOUR_STORAGE_KEY, encodeTourState, startTour } from "@/lib/tour/state";

const THRESHOLDS = [
  {
    id: "cosmos",
    number: "01",
    name: "HALLUCINATION HORIZON",
    href: "/cosmos",
    motion: "A fluent route bends while the evidence counter stays at zero.",
    verb: "RESIST THE ANSWER",
  },
  {
    id: "lab",
    number: "02",
    name: "INTUITION LAB",
    href: "/lab",
    motion: "One unfinished sentence separates into three testable worlds.",
    verb: "SEPARATE THE MEANINGS",
  },
  {
    id: "conservation",
    number: "03",
    name: "CONSERVATION LANDSCAPE",
    href: "/conservation",
    motion: "A dramatic model failure turns out to be a broken benchmark.",
    verb: "AUDIT THE EVIDENCE",
  },
  {
    id: "mission",
    number: "04",
    name: "ARTEMIS MISSION ROOM",
    href: "/mission",
    motion: "Five metres per second opens three different futures under one law.",
    verb: "COMMIT TO A FUTURE",
  },
] as const;

export function RoomThresholds() {
  const [active, setActive] = useState<(typeof THRESHOLDS)[number]["id"]>("cosmos");
  const activeRoom = THRESHOLDS.find((room) => room.id === active) ?? THRESHOLDS[0];

  const beginTour = () => {
    window.sessionStorage.setItem(TOUR_STORAGE_KEY, encodeTourState(startTour()));
    window.dispatchEvent(new Event(TOUR_STATE_EVENT));
  };

  const beginFreeExplore = () => {
    window.sessionStorage.removeItem(TOUR_STORAGE_KEY);
    window.dispatchEvent(new Event(TOUR_STATE_EVENT));
  };

  return (
    <section id="museum-rooms" className="lobby-thresholds" aria-label="Museum rooms">
      <div className="lobby-hypothesis-line" aria-hidden="true">
        <i data-active={active === "cosmos"} />
        <i data-active={active === "lab"} />
        <i data-active={active === "conservation"} />
        <i data-active={active === "mission"} />
      </div>
      <div className="lobby-room-list">
        {THRESHOLDS.map((room) => (
          <Link
            key={room.id}
            href={room.href}
            data-active={active === room.id}
            onMouseEnter={() => setActive(room.id)}
            onFocus={() => setActive(room.id)}
            onTouchStart={() => setActive(room.id)}
            onClick={beginFreeExplore}
          >
            <span>{room.number}</span>
            <b>{room.name}</b>
            <em>{room.verb}</em>
          </Link>
        ))}
      </div>
      <div className="lobby-causal-preview" aria-live="polite" data-room={activeRoom.id}>
        <span>WHEN YOU ENTER</span>
        <p>{activeRoom.motion}</p>
        <div aria-hidden="true"><i /><i /><i /></div>
      </div>
      <div className="lobby-actions">
        <Link className="lobby-tour-action" href="/cosmos?tour=1" onClick={beginTour}>
          START THE GUIDED TOUR <span>01 → 04</span>
        </Link>
        <a className="lobby-explore-action" href="#museum-rooms">EXPLORE ROOMS</a>
      </div>
    </section>
  );
}
