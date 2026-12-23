import { level } from "@/lib/scene/vector";

export const CASE_TABS = [
  { id: "story", label: "What happened", href: "/orbit?view=case" },
  { id: "instrument", label: "Test it yourself", href: "/orbit?view=instrument" },
  { id: "evidence", label: "The evidence", href: "/conservation" },
] as const;

/** Where the old answer sheet and the AI ended up after one orbit, in Earth radii. From quarantined-legacy-ood-e087-a24m.v1.json. */
export const CASE_ENDS = { sheet: level(2995.16706 / 6371, -1452.809697 / 6371), ai: level(3173.760132 / 6371, -1.010717 / 6371) } as const;
