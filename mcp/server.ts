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
  designLearningProbe,
  mapQuestion,
  runWorld,
  toToolError,
} from "./src/core.ts";
import {
  bridgeConceptsWireInputShape,
  bridgeConceptsWireOutputShape,
  challengeClaimWireInputShape,
  challengeClaimWireOutputShape,
  configureWorldWireInputShape,
  configureWorldWireOutputShape,
  designLearningProbeWireInputShape,
  designLearningProbeWireOutputShape,
  mapQuestionWireInputShape,
  mapQuestionWireOutputShape,
  runWorldWireInputShape,
  runWorldWireOutputShape,
} from "./src/wire-schemas.ts";

const LEGACY_WIDGET_URI = "ui://noether/hypothesis-ledger.html";
const QUESTION_MAP_WIDGET_URI = "ui://noether/question-map-v1.html";
const WIDGET_DOMAIN = "https://noether-intuition-lab.aanisakrasniqi.chatgpt.site";

export interface NoetherWidgetBundle {
  legacyLedgerHtml: string;
  questionMapHtml: string;
}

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

function questionMapFallback(result: ReturnType<typeof mapQuestion>): string {
  const branches = result.branches.map((branch, index) => {
    const route = branch.execution.status === "adapter_candidate"
      ? "checked world ready"
      : "bounded Learning Probe next";
    return `${index + 1}. ${branch.label}\n   ${branch.detail}\n   What separates it: ${branch.distinguishingClaim}\n   Next: ${route}.`;
  });
  return [
    "YOUR QUESTION, COMPRESSED INTO DIFFERENT MEANINGS",
    `“${result.source.text}”`,
    "",
    ...branches,
    "",
    "None is the answer and no world has been chosen. Ask the learner which numbered meaning they intended, or whether they want to add their own. Stop before starting an activity.",
  ].join("\n");
}

function usesLegacyQuestionMapContract(args: unknown): boolean {
  if (!args || typeof args !== "object" || !("branches" in args) || !Array.isArray(args.branches)) return false;
  return args.branches.some((branch) => {
    if (!branch || typeof branch !== "object" || !("execution" in branch)) return false;
    const execution = branch.execution;
    return Boolean(
      execution
      && typeof execution === "object"
      && (("status" in execution && execution.status === "unsupported_useful") || "missingExperiment" in execution),
    );
  });
}

function legacyQuestionMapResult(result: ReturnType<typeof mapQuestion>) {
  return {
    ...result,
    branches: result.branches.map((branch) => ({
      ...branch,
      execution: branch.execution.status === "adapter_candidate"
        ? {
          status: "adapter_candidate" as const,
          adapterId: branch.execution.adapterId,
          missingExperiment: null,
        }
        : {
          status: "unsupported_useful" as const,
          adapterId: null,
          missingExperiment: {
            name: branch.execution.probeSeed.activityGoal,
            neededMeasurement: branch.execution.probeSeed.measurementIdea,
          },
        },
    })),
  };
}

export function createNoetherServer(
  widgets: NoetherWidgetBundle,
  options: ConstructorParameters<typeof McpServer>[1] = {},
): McpServer {
  const server = new McpServer(
    { name: "noether-curiosity-companion", version: "0.4.0" },
    {
      ...options,
      instructions:
        "NOETHER has two faces: learn the predict-measure-diff method on the public site, then APPLY IT to any question here in the ChatGPT Question Lab. Follow this state machine. (1) For a new learner question, call map_question only. (2) Present its materially different branches in plain language. (3) STOP and ask which branch the learner means, or whether they want to edit/add one. Never infer that choice and never call another NOETHER tool in the same turn. (4) After an explicit later choice, every branch must reach an activity: call configure_world for a matching checked-in pressure, mission, or orbit world; otherwise call design_learning_probe. Never default to orbit. (5) After configure_world, when the learner says play, run, or otherwise accepts the activity, call run_world with the same known nodes and proposal. Present its outcome, measurements, scope, and interactive link. Never claim the model cannot execute a checked-in world. bridge_concepts runs only when the learner explicitly asks to connect two concepts; challenge_claim runs only for an explicit claim. Copy every source quote exactly with offsets. Never generate an executable law, equation, code, tolerance, evidence result, truth verdict, learner decision, or praise. Deterministic code owns measurements.",
    },
  );

  // Kept for transport compatibility with the currently deployed Worker, but
  // deliberately not attached to any Reset-3 tool. The old ledger is not the
  // Curiosity Engine's UI and therefore must not render for these data tools.
  registerAppResource(
    server,
    "Legacy NOETHER hypothesis ledger (unreferenced)",
    LEGACY_WIDGET_URI,
    {},
    async () => ({
      contents: [
        {
          uri: LEGACY_WIDGET_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: widgets.legacyLedgerHtml,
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

  registerAppResource(
    server,
    "NOETHER question-map branch cards",
    QUESTION_MAP_WIDGET_URI,
    {},
    async () => ({
      contents: [
        {
          uri: QUESTION_MAP_WIDGET_URI,
          mimeType: RESOURCE_MIME_TYPE,
          text: widgets.questionMapHtml,
          _meta: {
            ui: {
              prefersBorder: false,
              domain: WIDGET_DOMAIN,
              csp: { connectDomains: [], resourceDomains: [] },
            },
            "openai/widgetDescription":
              "An interactive map of materially different meanings in the learner's question. The learner—not the model—chooses which branch becomes an activity.",
            "openai/widgetPrefersBorder": false,
            "openai/widgetCSP": {
              connect_domains: [],
              resource_domains: [],
              redirect_domains: [],
            },
            "openai/widgetDomain": WIDGET_DOMAIN,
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
        "ALWAYS USE THIS TOOL FIRST for a new learner question, and use no other NOETHER tool in the same turn. Propose two to six materially different source-anchored branches. Branch types and distinguishing claims must differ. Mark each as adapter_candidate when a checked-in pressure, mission, or orbit world truly matches; otherwise mark it learning_probe_candidate with a concrete activity goal and measurement idea. After this tool returns, show the branches and STOP so the learner can choose. Do not choose a branch, default to orbit, fabricate support, answer the question, or issue a truth verdict. Every later chosen branch must reach configure_world or design_learning_probe.",
      inputSchema: mapQuestionWireInputShape,
      outputSchema: mapQuestionWireOutputShape,
      annotations: commonAnnotations,
      _meta: {
        ui: { resourceUri: QUESTION_MAP_WIDGET_URI, visibility: ["model", "app"] },
        "openai/outputTemplate": QUESTION_MAP_WIDGET_URI,
        "openai/toolInvocation/invoking": "Mapping source-anchored possibilities…",
        "openai/toolInvocation/invoked": "Question branches ready for learner review.",
      },
    },
    async (args) => {
      try {
        const result = mapQuestion(args);
        const structuredResult = usesLegacyQuestionMapContract(args)
          ? legacyQuestionMapResult(result)
          : result;
        return success(structuredResult, questionMapFallback(result));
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
        "Use only after the learner explicitly chose one mapped adapter_candidate branch in a later message. Never infer a choice and never default to orbit. Select exactly one matching checked-in adapter/base-pack pair—pressure.v1/bottle-mountain-drive.v1, mission.v1/artemis-free-return.v1, or orbit.v1/kepler-launch.v1—and propose only its allowlisted nonempty patch plus known active source node ids and a rationale. If no world matches, call design_learning_probe instead. The deterministic validator rejects unknown/rejected lineage, cross-family fields, extra fields, unsafe ranges, and no-op patches. End the learner-facing response with PLAY THIS. When the learner then says play or run, call run_world with these exact knownNodes and proposal; do not merely describe the configuration and do not claim execution is unavailable.",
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
          "The deterministic validator accepted this allowlisted, source-linked patch. Present the configured activity and end with PLAY THIS. When the learner accepts, call run_world using this exact payload; do not say the world cannot run.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "run_world",
    {
      title: "Run a checked-in deterministic world",
      description:
        "Use after configure_world when the learner says PLAY THIS, play, run, or otherwise accepts the configured activity. Reuse the exact knownNodes and proposal that configure_world accepted. This tool actually executes the checked-in deterministic pressure, mission, or orbit model and returns a scoped outcome, measurements, limits, and an interactive NOETHER URL. Present those results plainly. Do not replace them with a capability notice, infer beyond the declared scope, or call the result a general truth verdict.",
      inputSchema: runWorldWireInputShape,
      outputSchema: runWorldWireOutputShape,
      annotations: commonAnnotations,
      _meta: {
        "openai/toolInvocation/invoking": "Running the bounded deterministic world…",
        "openai/toolInvocation/invoked": "World run complete; measurements ready.",
      },
    },
    async (args) => {
      try {
        const result = runWorld(args);
        return success(
          result,
          [
            result.headline,
            ...result.measurementLines,
            `Scope: ${result.scope}`,
            `Open the hands-on world: ${result.interactiveUrl}`,
          ].join("\n"),
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "design_learning_probe",
    {
      title: "Turn a chosen branch into a bounded learning activity",
      description:
        "Use only after the learner explicitly chose a learning_probe_candidate branch in a later message. Design one bounded activity with exactly one change, at least one held-fixed condition, one measurement, exactly two materially separating outcomes, explicit limits, a prediction-before-reveal prompt, and a reflection line. Preserve exact source anchors and include the selected branch id in probe.sourceNodeIds. This is an activity design, not a fabricated simulation, generated law, evidence result, or truth verdict. Present the complete probe and end the learner-facing response with PLAY THIS.",
      inputSchema: designLearningProbeWireInputShape,
      outputSchema: designLearningProbeWireOutputShape,
      annotations: commonAnnotations,
      _meta: {
        "openai/toolInvocation/invoking": "Designing a bounded test for this branch…",
        "openai/toolInvocation/invoked": "Learning Probe ready to play.",
      },
    },
    async (args) => {
      try {
        return success(
          designLearningProbe(args),
          "The selected branch now has a bounded predict-measure-reflect activity. Show every limit and end with PLAY THIS.",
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
