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
  { id: "cosmos", href: "/cosmos", number: "01", name: "The Boundary", question: "Can fewer dimensions preserve everything?" },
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
  const mapButtonRef = useRef<HTMLButtonElement>(null);
  const provenanceButtonRef = useRef<HTMLButtonElement>(null);
  const mapCloseRef = useRef<HTMLButtonElement>(null);
  const provenanceCloseRef = useRef<HTMLButtonElement>(null);
  const current = ROOM_LINKS.find((item) => item.id === room) ?? ROOM_LINKS[0];

  useEffect(() => {
    const drawerId = mapOpen
      ? "museum-map-drawer"
      : provenanceOpen
        ? "museum-provenance-drawer"
        : null;
    if (!drawerId) return;

    const closeButton = mapOpen ? mapCloseRef.current : provenanceCloseRef.current;
    const opener = mapOpen ? mapButtonRef.current : provenanceButtonRef.current;
    const focusFrame = requestAnimationFrame(() => closeButton?.focus());

    const handleDrawerKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (mapOpen) setMapOpen(false);
        if (provenanceOpen) setProvenanceOpen(false);
        requestAnimationFrame(() => opener?.focus());
        return;
      }

      if (event.key !== "Tab") return;
      const drawer = document.getElementById(drawerId);
      const focusable = Array.from(drawer?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) ?? []).filter((element) => element.getClientRects().length > 0);
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable.at(-1) ?? first;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleDrawerKeys);
    return () => {
      cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", handleDrawerKeys);
    };
  }, [mapOpen, provenanceOpen]);

  const closeMap = () => {
    setMapOpen(false);
    requestAnimationFrame(() => mapButtonRef.current?.focus());
  };

  const closeProvenance = () => {
    setProvenanceOpen(false);
    requestAnimationFrame(() => provenanceButtonRef.current?.focus());
  };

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
        <button
          ref={mapButtonRef}
          type="button"
          className="museum-header-button"
          aria-expanded={mapOpen}
          aria-controls="museum-map-drawer"
          aria-haspopup="dialog"
          onClick={() => {
            setProvenanceOpen(false);
            setMapOpen(true);
          }}
        >
          ROOMS
        </button>
        <button
          ref={provenanceButtonRef}
          type="button"
          className="museum-header-button"
          aria-expanded={provenanceOpen}
          aria-controls="museum-provenance-drawer"
          aria-haspopup="dialog"
          onClick={() => {
            setMapOpen(false);
            setProvenanceOpen(true);
          }}
        >
          SOURCE
        </button>
      </header>

      {mapOpen && (
        <aside
          id="museum-map-drawer"
          className="museum-drawer museum-drawer--map"
          role="dialog"
          aria-modal="true"
          aria-labelledby="museum-map-title"
        >
          <button ref={mapCloseRef} type="button" className="museum-drawer-close" onClick={closeMap}>Close</button>
          <span className="museum-drawer-kicker">THE MUSEUM MAP</span>
          <h2 id="museum-map-title">One move. Four different kinds of evidence.</h2>
          <nav aria-label="Museum rooms">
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
        </aside>
      )}

      <ProvenanceDrawer
        open={provenanceOpen}
        onClose={closeProvenance}
        roomName={provenanceLabel}
        items={provenanceItems}
        closeButtonRef={provenanceCloseRef}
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
