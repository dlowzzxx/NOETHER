// Every world on the site, in the order the home page and the menu show them.
export interface WorldInfo {
  readonly id: string;
  readonly href: string;
  readonly name: string;
  readonly line: string;
}

export const WORLDS: readonly WorldInfo[] = [
  { id: "black-hole", href: "/gravity/light", name: "Black hole", line: "Fly in, cross the horizon, and try to send light home." },
  { id: "artemis", href: "/mission", name: "Artemis to the Moon", line: "Fly Orion around the Moon and back to Earth." },
  { id: "moon-flight", href: "/mission/custom", name: "Build a Moon flight", line: "Choose one engine burn and see where it takes you." },
  { id: "cannonball", href: "/gravity", name: "Newton’s cannonball", line: "Fire sideways until falling turns into an orbit." },
  { id: "holography", href: "/cosmos", name: "Holography and M-theory", line: "Can a surface hold everything that is inside it?" },
  { id: "ai-duel", href: "/orbit", name: "Two AIs learn gravity", line: "Give both the same launch and see which one stays in orbit." },
  { id: "broken-test", href: "/orbit/case", name: "The broken test", line: "An AI looked wrong. The answer sheet was worse." },
  { id: "gravity-rule", href: "/lab", name: "Change the rule of gravity", line: "Make gravity fade a little faster and compare the orbits." },
  { id: "symmetry", href: "/symmetry", name: "Symmetry lab", line: "Shape a landscape and see what stays constant." },
] as const;

export type WorldId = (typeof WORLDS)[number]["id"];

export const CODE_URL = "https://github.com/dlowzzxx/NOETHER";
