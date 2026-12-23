export type DemoSourceAnchor = Readonly<{
  file: string;
  text: string;
}>;

export type DemoShot = Readonly<{
  id: string;
  startSecond: number;
  endSecond: number;
  surface: "/" | "/cosmos" | "/lab" | "/conservation" | "/mission" | "hosted-mcp";
  mode: "real-product" | "owner-hosted-trace";
  ownerGate: "H4a" | null;
  anchors: readonly DemoSourceAnchor[];
}>;

export const DEMO_TARGET_SECONDS = 175;

/**
 * Machine-checkable counterpart to DEMO.md.
 *
 * This is deliberately not a product "video mode": every local shot points to the real room and
 * real learner-gated control. The hosted shot remains owner-gated until H4a is actually recorded.
 */
export const DEMO_REHEARSAL: readonly DemoShot[] = Object.freeze([
  {
    id: "cosmos-release",
    startSecond: 0,
    endSecond: 10,
    surface: "/cosmos",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "RELEASE THE MEANINGS" },
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "CORRELATION MASS" },
    ],
  },
  {
    id: "cosmos-intervention",
    startSecond: 10,
    endSecond: 22,
    surface: "/cosmos",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "COMMIT BEFORE REVEAL" },
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "ASK AGAIN" },
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "ADD A TEST" },
    ],
  },
  {
    id: "cosmos-horizon",
    startSecond: 22,
    endSecond: 30,
    surface: "/cosmos",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "CROSS THE HORIZON" },
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "NOT LITERAL TRANSFORMER PHYSICS" },
    ],
  },
  {
    id: "lab-fork-and-seal",
    startSecond: 30,
    endSecond: 43,
    surface: "/lab",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/noether-lab.tsx", text: "Freeze my review" },
      { file: "app/app/noether-lab.tsx", text: "Commit this meaning" },
      { file: "app/app/noether-lab.tsx", text: "Lock my prediction" },
    ],
  },
  {
    id: "hosted-gpt-trace",
    startSecond: 43,
    endSecond: 70,
    surface: "hosted-mcp",
    mode: "owner-hosted-trace",
    ownerGate: "H4a",
    anchors: [
      { file: "mcp/tests/server.test.ts", text: "propose_interpretations" },
      { file: "mcp/tests/server.test.ts", text: "compile_committed_world" },
      { file: "mcp/tests/server.test.ts", text: "run_deterministic_experiment" },
      { file: "mcp/tests/server.test.ts", text: "propose_semantic_revision" },
    ],
  },
  {
    id: "lab-evidence",
    startSecond: 70,
    endSecond: 85,
    surface: "/lab",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/noether-lab.tsx", text: "Run this experiment" },
      { file: "app/app/noether-lab.tsx", text: "NON-DISCRIMINATING" },
      { file: "app/app/noether-lab.tsx", text: "Commit my belief diff" },
    ],
  },
  {
    id: "conservation-autopsy",
    startSecond: 85,
    endSecond: 107,
    surface: "/conservation",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/conservation/conservation-lab.tsx", text: "MORE THAN ONE" },
      { file: "app/app/conservation/conservation-lab.tsx", text: "LOCK SUSPICION / REVEAL TRACE" },
      { file: "app/app/conservation/conservation-lab.tsx", text: "MODEL FAILURE / QUARANTINED" },
    ],
  },
  {
    id: "mission-branches",
    startSecond: 107,
    endSecond: 132,
    surface: "/mission",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/mission/mission-lab.tsx", text: "COMMIT YOUR OUTCOME / REVEAL THREE FUTURES" },
      { file: "app/app/mission/mission-lab.tsx", text: "OPEN THE NASA REFERENCE LANE" },
      { file: "app/app/mission/mission-lab.tsx", text: "NASA/JSC FLIGHT-DERIVED REFERENCE" },
    ],
  },
  {
    id: "tour-and-provenance",
    startSecond: 132,
    endSecond: 152,
    surface: "/",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/components/museum/tour-receipt.tsx", text: "No mastery score" },
      { file: "app/components/museum/provenance-drawer.tsx", text: "A proposal is not a verdict" },
      { file: "app/components/museum/museum-shell.tsx", text: "SOURCE" },
    ],
  },
  {
    id: "museum-conclusion",
    startSecond: 152,
    endSecond: 170,
    surface: "/cosmos",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/cosmos/cosmos-lab.tsx", text: "A compelling route is not yet a tested explanation" },
      { file: "app/app/page.tsx", text: "Make a prediction before the machine gets to persuade you" },
    ],
  },
  {
    id: "end-slate",
    startSecond: 170,
    endSecond: 175,
    surface: "/",
    mode: "real-product",
    ownerGate: null,
    anchors: [
      { file: "app/app/page.tsx", text: "NOETHER" },
      { file: "app/app/page.tsx", text: "The Museum of Testable Answers" },
    ],
  },
]);
