import {
  registerAppResource,
  registerAppTool,
  RESOURCE_MIME_TYPE,
} from "@modelcontextprotocol/ext-apps/server";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";

import {
  compileCommittedWorld,
  proposeInterpretations,
  proposeSemanticRevision,
  runDeterministicExperiment,
  toToolError,
} from "./src/core.ts";
import {
  compileCommittedWorldShape,
  proposeInterpretationsShape,
  proposeRevisionShape,
  runExperimentShape,
} from "./src/schemas.ts";

const WIDGET_URI = "ui://noether/hypothesis-ledger.html";

const commonAnnotations = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

const stageOutput = {
  stage: z.string(),
  authorityNotice: z.string(),
  learnerActionRequired: z.string(),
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
    { name: "noether-companion", version: "0.1.0" },
    {
      ...options,
      instructions:
        "NOETHER preserves learner authority. Never fabricate learner quotes, choices, predictions, or belief diffs. First propose source-anchored competing interpretations. Compile only after the learner reviews them, explicitly chooses a meaning, and states a prediction. Run evidence only from the returned committed-world token. Propose a semantic revision only after deterministic evidence is shown and the learner writes a belief diff. Proposals are hypotheses, never truth verdicts or praise.",
    },
  );

  registerAppResource(
    server,
    "NOETHER hypothesis ledger",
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
              csp: {
                connectDomains: [],
                resourceDomains: [],
              },
            },
          },
        },
      ],
    }),
  );

  registerAppTool(
    server,
    "propose_interpretations",
    {
      title: "Map competing meanings",
      description:
        "First step only. Accept only a central-force or orbit hypothesis; ask vague or out-of-domain requests to clarify instead of relabeling them. For a learner's raw hypothesis (500 characters maximum), supply source-anchored thought units and materially competing interpretations whose labels, paraphrases, assumptions, and semantic classes describe genuinely different mechanisms. Copy every quote exactly from the hypothesis. Mark radial-exponent and source-strength candidates executable; mark environmental and other candidates non-executable. Present candidates neutrally for learner review; do not choose, praise, compile, or imply that any candidate is true.",
      inputSchema: proposeInterpretationsShape,
      outputSchema: {
        ...stageOutput,
        hypothesis: z.string(),
        interpretationToken: z.string(),
        interpretation: z.record(z.unknown()),
      },
      annotations: commonAnnotations,
      _meta: {
        ui: { resourceUri: WIDGET_URI },
        "openai/toolInvocation/invoking": "Mapping possible meanings…",
        "openai/toolInvocation/invoked": "Meanings ready for learner review.",
      },
    },
    async (args) => {
      try {
        return success(
          proposeInterpretations(args),
          "I mapped competing meanings. The learner must review, correct, and choose before compilation.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "compile_committed_world",
    {
      title: "Compile learner-committed world",
      description:
        "Second step only, after the learner explicitly reviewed the returned interpretation proposal, chose a meaning, and authored a prediction. Return that proposal and its token unchanged, then supply the typed compilation plus a faithful learner commitment receipt. Never invent the confirmation quote or prediction. This validates a model candidate; it does not run evidence or declare truth.",
      inputSchema: compileCommittedWorldShape,
      outputSchema: {
        ...stageOutput,
        committedWorldToken: z.string(),
        interpretationProposal: z.record(z.unknown()),
        commitmentReceipt: z.record(z.unknown()),
        compilation: z.record(z.unknown()),
      },
      annotations: commonAnnotations,
      _meta: {
        ui: { resourceUri: WIDGET_URI },
        "openai/toolInvocation/invoking": "Checking the learner's commitment…",
        "openai/toolInvocation/invoked": "Committed world compiled.",
      },
    },
    async (args) => {
      try {
        return success(
          compileCommittedWorld(args),
          "The chosen meaning is compiled as a testable world. No evidence has been revealed yet.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "run_deterministic_experiment",
    {
      title: "Run frozen NOETHER experiment",
      description:
        "Third step only, after the learner chooses an experiment. Run one frozen central-force experiment from a valid committed-world token. The server's independent solvers, named reference, thresholds, and verdict rules are fixed; do not supply or alter code, tolerances, evidence, or verdicts. Show the measured result without calling the hypothesis true.",
      inputSchema: runExperimentShape,
      outputSchema: {
        ...stageOutput,
        committedWorldToken: z.string(),
        evidenceToken: z.string(),
        experimentId: z.string(),
        discrimination: z.record(z.unknown()),
        metrics: z.record(z.unknown()),
        fixedThresholds: z.record(z.number()),
        trajectoryPreview: z.record(z.array(z.object({ x: z.number(), y: z.number() }))),
      },
      annotations: commonAnnotations,
      _meta: {
        ui: { resourceUri: WIDGET_URI },
        "openai/toolInvocation/invoking": "Running two solvers against the reference…",
        "openai/toolInvocation/invoked": "Deterministic evidence measured.",
      },
    },
    async (args) => {
      try {
        return success(
          runDeterministicExperiment(args),
          "The deterministic engine measured this committed world. The learner should explain the evidence before revision.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  registerAppTool(
    server,
    "propose_semantic_revision",
    {
      title: "Propose an evidence-linked re-interpretation",
      description:
        "Fourth step only, after the learner has seen valid deterministic evidence and authored a belief diff. Supply the prior committed world, its evidence token, the learner's own reflection, and a meaning-level revision. The source semantic class must change. Leave acceptance to the learner; never call the revision better, correct, or true.",
      inputSchema: proposeRevisionShape,
      outputSchema: {
        ...stageOutput,
        evidenceToken: z.string(),
        beliefDiff: z.record(z.unknown()),
        revision: z.record(z.unknown()),
      },
      annotations: commonAnnotations,
      _meta: {
        ui: { resourceUri: WIDGET_URI },
        "openai/toolInvocation/invoking": "Linking a semantic alternative to the evidence…",
        "openai/toolInvocation/invoked": "Revision ready for learner decision.",
      },
    },
    async (args) => {
      try {
        return success(
          proposeSemanticRevision(args),
          "A semantic alternative is ready. The learner may accept, edit, or decline it.",
        );
      } catch (error) {
        return toToolError(error);
      }
    },
  );

  return server;
}
