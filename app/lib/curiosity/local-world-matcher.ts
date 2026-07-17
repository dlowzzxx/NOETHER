export type LocalWorldDestination = "gravity" | "orbit" | "mission" | "pressure";

export interface LocalWorldSuggestion {
  readonly nodeId: string;
  readonly destination: LocalWorldDestination;
  readonly label: string;
  readonly detail: string;
  readonly matchedQuote: string;
  readonly matchStart: number;
  readonly matchEnd: number;
}

interface Token {
  readonly value: string;
  readonly start: number;
  readonly end: number;
}

interface SuggestionRule {
  readonly nodeId: string;
  readonly destination: LocalWorldDestination;
  readonly strong: ReadonlySet<string>;
  readonly context: ReadonlySet<string>;
  readonly minimumContextMatches: number;
  readonly label: string;
  readonly detail: string;
  readonly dedupeGroup: string;
}

const WORD = /[a-z0-9]+(?:'[a-z]+)?/giu;

const RULES: readonly SuggestionRule[] = [
  {
    nodeId: "keyword-orbit-model-branch",
    destination: "orbit",
    strong: new Set(["ai", "pinn", "neural", "network", "memorize", "memorized", "generalize", "generalized"]),
    context: new Set(["learn", "learned", "learning", "model", "energy", "trajectory", "prediction"]),
    minimumContextMatches: 2,
    label: "Challenge an orbit model outside the movie it already saw.",
    detail: "A deterministic keyword match—not AI—found a model-learning question. Orbit Lab can compare a learned trajectory with independent physics and expose where agreement stops.",
    dedupeGroup: "orbit",
  },
  {
    nodeId: "keyword-cannonball-branch",
    destination: "gravity",
    strong: new Set(["cannon", "cannonball", "escape", "fall", "falls", "falling", "fell", "miss", "missing"]),
    context: new Set(["moon", "earth", "gravity", "orbit", "speed", "sideways", "satellite"]),
    minimumContextMatches: 2,
    label: "Fire the falling object until the ground keeps curving away.",
    detail: "A deterministic keyword match—not AI—found a falling/orbit question. Newton's Cannonball lets you aim, fire, expose the pull, and discover circular and escape thresholds with a tested Newtonian solver.",
    dedupeGroup: "gravity-playground",
  },
  {
    nodeId: "keyword-orbit-branch",
    destination: "orbit",
    strong: new Set(["orbit", "orbits", "orbiting", "gravity", "gravitational", "satellite", "satellites"]),
    context: new Set(["moon", "earth", "fall", "falls", "falling", "fell", "speed", "velocity"]),
    minimumContextMatches: 2,
    label: "Test whether an orbit is continuous falling that keeps missing.",
    detail: "A deterministic keyword match—not AI—found an orbit/gravity question. The checked-in Orbit Lab lets you change motion and test the consequence with deterministic solvers.",
    dedupeGroup: "orbit",
  },
  {
    nodeId: "keyword-mission-branch",
    destination: "mission",
    strong: new Set(["artemis", "mission", "spacecraft", "rocket", "lunar", "flyby", "burn"]),
    context: new Set(["moon", "earth", "journey", "travel", "launch", "trajectory"]),
    minimumContextMatches: 2,
    label: "Build and fly a Moon-bound trajectory yourself.",
    detail: "A deterministic keyword match—not AI—found a Moon-flight question. Flight Forge lets you predict, launch, pause, inspect telemetry, and retry one control.",
    dedupeGroup: "mission",
  },
  {
    nodeId: "keyword-pressure-branch",
    destination: "pressure",
    strong: new Set(["bottle", "pressure", "altitude", "sealed", "squeeze", "squeezed", "collapse", "collapsed"]),
    context: new Set(["air", "gas", "mountain", "coast", "temperature", "shape"]),
    minimumContextMatches: 2,
    label: "Turn the pressure question into a bottle experiment.",
    detail: "A deterministic keyword match—not AI—found an air-pressure question. The bottle world lets you move altitude, predict the direction, and compare with a bounded gas model.",
    dedupeGroup: "pressure",
  },
] as const;

function tokenize(question: string): readonly Token[] {
  return Array.from(question.matchAll(WORD), (match) => ({
    value: match[0].toLocaleLowerCase("en-US"),
    start: match.index,
    end: match.index + match[0].length,
  }));
}

function matchingTokens(tokens: readonly Token[], rule: SuggestionRule): readonly Token[] {
  return tokens.filter((token) => rule.strong.has(token.value) || rule.context.has(token.value));
}

/**
 * A deliberately small, deterministic offline bridge. It never invents a branch,
 * calls a model, or claims semantic understanding; it only routes explicit words
 * to worlds that are already checked into this repository.
 */
export function suggestLocalWorlds(question: string): readonly LocalWorldSuggestion[] {
  const tokens = tokenize(question);
  const claimedGroups = new Set<string>();
  const suggestions: LocalWorldSuggestion[] = [];

  for (const rule of RULES) {
    const matches = matchingTokens(tokens, rule);
    const hasStrongMatch = matches.some((token) => rule.strong.has(token.value));
    const distinctContextMatches = new Set(
      matches.filter((token) => rule.context.has(token.value)).map((token) => token.value),
    ).size;
    if (!hasStrongMatch && distinctContextMatches < rule.minimumContextMatches) continue;
    if (claimedGroups.has(rule.dedupeGroup)) continue;

    const anchor = matches[0];
    if (!anchor) continue;
    claimedGroups.add(rule.dedupeGroup);
    suggestions.push({
      nodeId: rule.nodeId,
      destination: rule.destination,
      label: rule.label,
      detail: rule.detail,
      matchedQuote: question.slice(anchor.start, anchor.end),
      matchStart: anchor.start,
      matchEnd: anchor.end,
    });
  }

  return suggestions;
}
