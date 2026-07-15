export const TOUR_STORAGE_KEY = "noether.museum.tour.v1";
export const TOUR_STATE_EVENT = "noether:museum-tour-change";

export const TOUR_ROOM_ORDER = ["cosmos", "lab", "conservation", "mission"] as const;

export type TourRoomId = (typeof TOUR_ROOM_ORDER)[number];

export type MuseumTourState = Readonly<{
  tourStep: number;
  completedRoomIds: readonly TourRoomId[];
}>;

export const EMPTY_TOUR_STATE: MuseumTourState = Object.freeze({
  tourStep: 0,
  completedRoomIds: Object.freeze([]),
});

function isTourRoomId(value: unknown): value is TourRoomId {
  return typeof value === "string" && TOUR_ROOM_ORDER.includes(value as TourRoomId);
}

export function parseTourState(value: unknown): MuseumTourState {
  if (!value || typeof value !== "object" || Array.isArray(value)) return EMPTY_TOUR_STATE;

  const record = value as Record<string, unknown>;
  const keys = Object.keys(record);
  if (keys.some((key) => key !== "tourStep" && key !== "completedRoomIds")) {
    return EMPTY_TOUR_STATE;
  }

  const rawStep = record.tourStep;
  const rawCompleted = record.completedRoomIds;
  if (!Number.isInteger(rawStep) || typeof rawStep !== "number") return EMPTY_TOUR_STATE;
  if (!Array.isArray(rawCompleted) || rawCompleted.some((room) => !isTourRoomId(room))) {
    return EMPTY_TOUR_STATE;
  }

  const completedRoomIds = TOUR_ROOM_ORDER.filter((room) => rawCompleted.includes(room));
  return Object.freeze({
    tourStep: Math.max(0, Math.min(TOUR_ROOM_ORDER.length, rawStep)),
    completedRoomIds: Object.freeze(completedRoomIds),
  });
}

export function decodeTourState(raw: string | null): MuseumTourState {
  if (!raw) return EMPTY_TOUR_STATE;
  try {
    return parseTourState(JSON.parse(raw));
  } catch {
    return EMPTY_TOUR_STATE;
  }
}

export function encodeTourState(state: MuseumTourState): string {
  const safe = parseTourState(state);
  return JSON.stringify({
    tourStep: safe.tourStep,
    completedRoomIds: safe.completedRoomIds,
  });
}

export function startTour(): MuseumTourState {
  return Object.freeze({ tourStep: 0, completedRoomIds: Object.freeze([]) });
}

export function completeTourRoom(
  current: MuseumTourState,
  roomId: TourRoomId,
): MuseumTourState {
  const safe = parseTourState(current);
  const completedRoomIds = TOUR_ROOM_ORDER.filter(
    (room) => safe.completedRoomIds.includes(room) || room === roomId,
  );
  const completedIndex = TOUR_ROOM_ORDER.indexOf(roomId);
  return Object.freeze({
    tourStep: Math.max(safe.tourStep, Math.min(completedIndex + 1, TOUR_ROOM_ORDER.length)),
    completedRoomIds: Object.freeze(completedRoomIds),
  });
}

export function nextTourHref(state: MuseumTourState): string {
  const safe = parseTourState(state);
  if (safe.tourStep >= TOUR_ROOM_ORDER.length) return "/?tour=result";
  const nextRoom = TOUR_ROOM_ORDER[safe.tourStep];
  return nextRoom ? `/${nextRoom}?tour=1` : "/";
}
