import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

import {
  bridgeConcepts,
  challengeClaim,
  configureWorld,
  mapQuestion,
  toToolError,
} from "./src/core.ts";
import {
  bridgeConceptsWireInputShape,
  bridgeConceptsWireOutputShape,
  challengeClaimWireInputShape,
  challengeClaimWireOutputShape,
  configureWorldWireInputShape,
  configureWorldWireOutputShape,
  mapQuestionWireInputShape,
  mapQuestionWireOutputShape,
} from "./src/wire-schemas.ts";

const WIDGET_URI = "ui://noether/hypothesis-ledger.html";

const commonAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

function success(result: Record<string, unknown>, message: string) {
  return {
    content: [{ type: "text" as const, text: message }],
    structuredContent: result,
  };
}

export function createNoetherServer(
  widgetHtml: string,
  options: ConstructorParameters<typeof McpServer>[1] = {},
): McpServer {
  const server = new McpServer(
    { name: "noether-curiosity-companion", version: "0.3.0" },
    {
      ...options,
      instructions:
        "NOETHER is a learner-authority curiosity engine, not an orbit bot. Follow this conversation state machine. (1) For a new learner question, call map_question only. (2) Present its materially different branches in plain language. (3) STOP and ask the learner which branch they mean, or whether they want to edit/add one. Never infer that choice from the original question and never call configure_world in the same assistant turn as map_question. (4) Only after an explicit later learner choice may configure_world validate the matching checked-in pressure, mission, or orbit adapter. Never default to orbit because it is available. If no adapter fits, keep the branch useful and name the missing experiment. bridge_concepts runs only when the learner explicitly asks to connect two concepts; challenge_claim runs only for an explicit claim. Copy every source quote exactly with offsets. Never generate a law, equation, executable code, tolerance, evidence result, truth verdict, learner decision, or praise. Deterministic code owns measurements.",
    },
  );

  // Kept for transport compatibility with the currently deployed Worker, but
  // deliberately not attached to any Reset-3 tool. The old ledger is not the
  // Curiosity Engine's UI and therefore must not render for these data tools.
  registerAppResource(
    server,
    "Legacy NOETHER hypothesis ledger (unreferenced)",
    WIDGET_URI,
    {},
    async () => ({
      contents: [
        {
          uri: WIDGET_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: widgetHtml,
          _meta: {
            ui: {
              prefersBorder: false,
              csp: { connectDomains: [], resourceDomains: [] },
            },
          },
        },
      ],
    }),
  );

  registerAppTool(
    server,
    "map_question",
    {
      title: "Map a question into competing branches",
      description:
        "ALWAYS USE THIS TOOL FIRST for a new learner question, and use no other NOETHER tool in the same turn. Propose two to six materially different graph branches. Every question and branch node must carry exact source quote/start/end anchors. Branch types and distinguishing claims must differ. A branch that cannot run in pressure.v1, mission.v1, or orbit.v1 must remain visible as unsupported_useful and name the missing experiment and needed measurement. After this tool returns, show the branches and STOP so the learner can choose. Do not choose a branch, default to orbit, fabricate support, answer the question, or issue a truth verdict.",
      inputSchema: mapQuestionWireInputShape,
      outputSchema: mapQuestionWireOutputShape,
      annotations: commonAnnotations,
      _meta: {
        "openai/toolInvocation/invoking": "Mapping source-anchored possibilities…",
        "openai/toolInvocation/invoked": "Question branches ready for learner review.",
      },
    },
    async (args) => {
      try {
        return success(
          mapQuestion(args),
          "I mapped competing source-anchored branches. Stop now: show them plainly and ask the learner which one they mean. Do not configure a world yet.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "bridge_concepts",
    {
      title: "Bridge two concepts without hiding the break",
      description:
        "Propose a bounded analogy between two exact source-grounded concepts. Return the shared structure, the point where transfer breaks, and a named discriminator with two separating outcomes. Reuse the exact anchors from both concepts in sharedStructure and preserve lineage in the discriminator. Do not call the analogy true, explanatory, or proven.",
      inputSchema: bridgeConceptsWireInputShape,
      outputSchema: bridgeConceptsWireOutputShape,
      annotations: commonAnnotations,
      _meta: {
        "openai/toolInvocation/invoking": "Testing where the analogy holds and breaks…",
        "openai/toolInvocation/invoked": "Bounded concept bridge ready.",
      },
    },
    async (args) => {
      try {
        return success(
          bridgeConcepts(args),
          "The shared structure, break point, and discriminator are visible together for inspection.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "configure_world",
    {
      title: "Validate a bounded world configuration",
      description:
        "Use only after the learner explicitly chose one mapped branch in a later message. Never infer a choice from the initial question and never default to orbit. Select exactly one matching checked-in adapter/base-pack pair—pressure.v1/bottle-mountain-drive.v1, mission.v1/artemis-free-return.v1, or orbit.v1/kepler-launch.v1—and propose only its allowlisted nonempty patch plus known active source node ids and a rationale. If the chosen branch is unsupported, do not call this tool. The deterministic validator rejects unknown/rejected lineage, cross-family fields, extra fields, unsafe ranges, and no-op patches. This tool returns no generated law, code, trajectory, evidence, or verdict.",
      inputSchema: configureWorldWireInputShape,
      outputSchema: configureWorldWireOutputShape,
      annotations: commonAnnotations,
      _meta: {
        "openai/toolInvocation/invoking": "Checking the bounded world patch…",
        "openai/toolInvocation/invoked": "World patch validated.",
      },
    },
    async (args) => {
      try {
        return success(
          configureWorld(args),
          "The deterministic validator accepted this allowlisted, source-linked patch. No world or evidence has been run.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "challenge_claim",
    {
      title: "Separate a claim into source, inference, and speculation",
      description:
        "Challenge one source-anchored claim by explicitly separating exact source items, inferences that cite those items, and speculations that cite those inferences. Propose one named next test with what changes, what is measured, and how different observations discriminate. Preserve the claim's lineage and do not return a truth, correctness, pass/fail, confirmation, or debunking verdict.",
      inputSchema: challengeClaimWireInputShape,
      outputSchema: challengeClaimWireOutputShape,
      annotations: commonAnnotations,
      _meta: {
        "openai/toolInvocation/invoking": "Separating source, inference, and speculation…",
        "openai/toolInvocation/invoked": "Claim structure and next test ready.",
      },
    },
    async (args) => {
      try {
        return success(
          challengeClaim(args),
          "Source, inference, speculation, and the proposed next test are separated without a truth verdict.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  return server;
}
