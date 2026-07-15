"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Director, type MuseumActor } from "./director";
import { ProvenanceDrawer, type ProvenanceItem } from "./provenance-drawer";
import { TOUR_STATE_EVENT, TOUR_STORAGE_KEY } from "@/lib/tour/state";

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

export type MuseumRoomId = "lobby" | "cosmos" | "lab" | "conservation" | "mission";

const ROOM_LINKS: readonly Readonly<{
  id: MuseumRoomId;
  href: string;
  number: string;
  name: string;
  question: string;
}>[] = [
  { id: "lobby", href: "/", number: "00", name: "Lobby", question: "Where do I begin?" },
  { id: "cosmos", href: "/cosmos", number: "01", name: "Hallucination Horizon", question: "Why can fluency feel inevitable?" },
  { id: "lab", href: "/lab", number: "02", name: "Intuition Lab", question: "What did my sentence mean?" },
  { id: "conservation", href: "/conservation", number: "03", name: "Conservation Landscape", question: "Which part of the evidence failed?" },
  { id: "mission", href: "/mission", number: "04", name: "Artemis Mission Room", question: "What can five metres per second change?" },
] as const;

const DEFAULT_PROVENANCE: readonly ProvenanceItem[] = [
  { label: "YOU", detail: "Your prediction or interpretation is recorded before reveal." },
  { label: "GPT-5.6", detail: "Typed semantic proposals are visibly separate from learner language." },
  { label: "MODEL", detail: "Deterministic code owns trajectories and numerical reports." },
  { label: "EVIDENCE", detail: "A named reference owns only the scoped comparison it supports." },
] as const;

export function MuseumHeader({
  room,
  actor,
  provenanceLabel,
  provenanceItems = DEFAULT_PROVENANCE,
  showActor = true,
}: Readonly<{
  room: MuseumRoomId;
  actor: MuseumActor;
  provenanceLabel: string;
  provenanceItems?: readonly ProvenanceItem[];
  showActor?: boolean;
}>) {
  const [mapOpen, setMapOpen] = useState(false);
  const [provenanceOpen, setProvenanceOpen] = useState(false);
  const guided = useSyncExternalStore(subscribeToTourState, guidedTourSnapshot, () => false);
  const mapCloseRef = useRef<HTMLButtonElement>(null);
  const current = ROOM_LINKS.find((item) => item.id === room) ?? ROOM_LINKS[0];

  useEffect(() => {
    if (!mapOpen) return;
    requestAnimationFrame(() => mapCloseRef.current?.focus());
  }, [mapOpen]);

  return (
    <>
      <header className="museum-header" data-show-actor={showActor}>
        <Link className="museum-wordmark" href="/" aria-label="NOETHER museum lobby">
          <b>NOETHER</b><span>MUSEUM OF TESTABLE ANSWERS</span>
        </Link>
        <div className="museum-room-id">
          <span>{room !== "lobby" && guided ? "GUIDED TOUR" : `${current.number} / 04`}</span>
          <b>{current.name}</b>
        </div>
        <span className="museum-header-provenance">{provenanceLabel}</span>
        {showActor && (
          <div className="museum-header-owner" aria-label={`Current author: ${actor}`}>
            <span>NOW</span><b>{actor}</b>
          </div>
        )}
        <button type="button" className="museum-header-button" aria-expanded={mapOpen} onClick={() => setMapOpen(true)}>
          ROOMS
        </button>
        <button type="button" className="museum-header-button" aria-expanded={provenanceOpen} onClick={() => setProvenanceOpen(true)}>
          SOURCE
        </button>
      </header>

      {mapOpen && (
        <nav className="museum-drawer museum-drawer--map" aria-label="Museum rooms">
          <button ref={mapCloseRef} type="button" className="museum-drawer-close" onClick={() => setMapOpen(false)}>Close</button>
          <span className="museum-drawer-kicker">THE MUSEUM MAP</span>
          <h2>One move. Four different kinds of evidence.</h2>
          <ol>
            {ROOM_LINKS.map((item) => (
              <li key={item.id} data-current={item.id === room}>
                <Link href={item.href} onClick={() => setMapOpen(false)}>
                  <span>{item.number}</span><b>{item.name}</b><em>{item.question}</em>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <ProvenanceDrawer
        open={provenanceOpen}
        onClose={() => setProvenanceOpen(false)}
        roomName={provenanceLabel}
        items={provenanceItems}
      />
    </>
  );
}

export function MuseumShell({
  room,
  actor,
  provenanceLabel,
  director,
  children,
  className = "",
  provenanceItems,
}: Readonly<{
  room: MuseumRoomId;
  actor: MuseumActor;
  provenanceLabel: string;
  director: Readonly<{ prompt: string; why: string }>;
  children: ReactNode;
  className?: string;
  provenanceItems?: readonly ProvenanceItem[];
}>) {
  return (
    <div className={`museum-shell museum-shell--${room} ${className}`.trim()}>
      <MuseumHeader room={room} actor={actor} provenanceLabel={provenanceLabel} provenanceItems={provenanceItems} showActor={false} />
      <Director actor={actor} prompt={director.prompt} why={director.why} />
      <main className="museum-room-stage">{children}</main>
    </div>
  );
}
