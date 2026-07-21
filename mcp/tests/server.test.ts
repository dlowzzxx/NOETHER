import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { createNoetherServer } from "../server.ts";
import {
  MAX_MCP_BATCH_ITEMS,
  MAX_MCP_BODY_BYTES,
  handleNoetherMcpRequest,
} from "../worker-handler.ts";
import type { NoetherWidgetBundle } from "../server.ts";

const question = "Why can a sealed bottle change shape after a mountain-to-coast drive?";

function loadWidgets(): NoetherWidgetBundle {
  return {
    legacyLedgerHtml: readFileSync(new URL("../../app/worker/noether-widget.html", import.meta.url), "utf8"),
    questionMapHtml: readFileSync(new URL("../../app/worker/question-map-widget.html", import.meta.url), "utf8"),
  };
}

function sourceAnchor(quote: string) {
  const start = question.indexOf(quote);
  assert.notEqual(start, -1);
  return { sourceId: "request-1", quote, start, end: start + quote.length };
}

function mapArguments() {
  return {
    source: { id: "request-1", text: question, actor: "learner" },
    questionNode: {
      id: "question-1",
      kind: "question",
      actor: "learner",
      label: "Why did the sealed bottle change shape?",
      detail: "The learner asks which mechanism changes a sealed bottle during descent.",
      sourceAnchors: [sourceAnchor("sealed bottle")],
      sourceNodeIds: [],
    },
    branches: [
      {
        id: "pressure-branch",
        kind: "possible_mechanism",
        actor: "gpt",
        label: "Outside pressure changed during descent",
        detail: "A changed pressure difference can load the flexible bottle wall.",
        sourceAnchors: [sourceAnchor("mountain-to-coast")],
        sourceNodeIds: ["question-1"],
        branchType: "causal_mechanism",
        distinguishingClaim: "External pressure supplies the changed load in this branch.",
        execution: { status: "adapter_candidate", adapterId: "pressure.v1", probeSeed: null },
      },
      {
        id: "temperature-branch",
        kind: "assumption",
        actor: "gpt",
        label: "Temperature may not have stayed fixed",
        detail: "A temperature history could change the trapped gas pressure during the drive.",
        sourceAnchors: [sourceAnchor("drive")],
        sourceNodeIds: ["question-1"],
        branchType: "boundary_condition",
        distinguishingClaim: "The trapped gas temperature history is load-bearing in this branch.",
        execution: {
          status: "learning_probe_candidate",
          adapterId: null,
          probeSeed: {
            activityGoal: "Separate temperature history from outside-pressure loading.",
            measurementIdea: "Record gas temperature and wall shape while reproducing the pressure path.",
          },
        },
      },
    ],
  };
}

function legacyMapArguments(): Record<string, unknown> {
  const input = structuredClone(mapArguments()) as any;
  input.branches = input.branches.map((branch: any) => {
    if (branch.execution.status === "adapter_candidate") {
      return {
        ...branch,
        execution: {
          status: "adapter_candidate",
          adapterId: branch.execution.adapterId,
          missingExperiment: null,
        },
      };
    }
    return {
      ...branch,
      execution: {
        status: "unsupported_useful",
        adapterId: null,
        missingExperiment: {
          name: branch.execution.probeSeed?.activityGoal ?? "Bounded comparison",
          neededMeasurement: branch.execution.probeSeed?.measurementIdea ?? "Record one separating observation.",
        },
      },
    };
  });
  return input;
}

const connectorRejectedKeywords = new Set([
  "$ref",
  "const",
  "anyOf",
  "oneOf",
  "allOf",
  "exclusiveMinimum",
  "exclusiveMaximum",
]);

function assertConservativeConnectorSchema(value: unknown, path = "schema"): void {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach((entry, index) => assertConservativeConnectorSchema(entry, `${path}[${index}]`));
    return;
  }
  for (const [key, child] of Object.entries(value)) {
    assert.equal(connectorRejectedKeywords.has(key), false, `${path}.${key} is not connector-safe`);
    if (key === "items") {
      assert.equal(Array.isArray(child), false, `${path}.items must use one uniform item schema`);
    }
    assertConservativeConnectorSchema(child, `${path}.${key}`);
  }
}

test("MCP v0.4.0 advertises six read-only tools and a branch-card fallback", async () => {
  const widgets = loadWidgets();
  const server = createNoetherServer(widgets);
  const client = new Client({ name: "noether-test-client", version: "0.2.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  try {
    const tools = await client.listTools();
    assert.deepEqual(
      tools.tools.map((tool) => tool.name),
      ["map_question", "bridge_concepts", "configure_world", "run_world", "design_learning_probe", "challenge_claim"],
    );
    for (const tool of tools.tools) {
      assert.equal(tool.annotations?.readOnlyHint, true);
      assert.equal(tool.annotations?.destructiveHint, false);
      assert.equal(tool.annotations?.openWorldHint, false);
      assert.ok(tool.outputSchema, `${tool.name} must advertise an exact output schema`);
      assert.equal((tool.outputSchema as { additionalProperties?: boolean }).additionalProperties, false);
      const ui = (tool._meta as { ui?: { resourceUri?: string } } | undefined)?.ui;
      if (tool.name === "map_question") {
        assert.equal(ui?.resourceUri, "ui://noether/question-map-v1.html");
      } else {
        assert.equal(ui, undefined, "only map_question may attach the branch-card widget");
      }
      assertConservativeConnectorSchema(tool.inputSchema, `${tool.name}.inputSchema`);
      assertConservativeConnectorSchema(tool.outputSchema, `${tool.name}.outputSchema`);
    }
    const mapTool = tools.tools.find((tool) => tool.name === "map_question");
    const worldTool = tools.tools.find((tool) => tool.name === "configure_world");
    const runTool = tools.tools.find((tool) => tool.name === "run_world");
    const probeTool = tools.tools.find((tool) => tool.name === "design_learning_probe");
    assert.match(mapTool?.description ?? "", /STOP so the learner can choose/);
    assert.match(mapTool?.description ?? "", /default to orbit/);
    assert.match(worldTool?.description ?? "", /explicitly chose one mapped .*branch in a later message/);
    assert.match(worldTool?.description ?? "", /never default to orbit/i);
    assert.match(worldTool?.description ?? "", /PLAY THIS/);
    assert.match(runTool?.description ?? "", /actually executes/i);
    assert.match(probeTool?.description ?? "", /prediction/i);
    assert.match(probeTool?.description ?? "", /PLAY THIS/);
    assert.doesNotMatch(tools.tools.map((tool) => tool.description).join(" "), /unsupported/i);

    // The legacy resource remains unreferenced; the versioned branch-card resource is attached only to map_question.
    const resources = await client.listResources();
    assert.deepEqual(resources.resources.map((resource) => resource.uri), [
      "ui://noether/hypothesis-ledger.html",
      "ui://noether/question-map-v1.html",
    ]);
    const branchCards = await client.readResource({ uri: "ui://noether/question-map-v1.html" });
    assert.equal(branchCards.contents[0]?.mimeType, "text/html;profile=mcp-app");
    assert.match((branchCards.contents[0] as { text?: string }).text ?? "", /THIS IS WHAT I MEAN/);
    assert.match((branchCards.contents[0] as { text?: string }).text ?? "", /sendFollowUpMessage/);

    const result = await client.callTool({ name: "map_question", arguments: mapArguments() });
    assert.equal(result.isError, undefined);
    assert.equal((result.structuredContent as { stage?: string } | undefined)?.stage, "question_mapped");
    const content = result.content as Array<{ type: string; text?: string }> | undefined;
    const fallback = content?.[0]?.type === "text" ? content[0].text ?? "" : "";
    assert.match(fallback, /YOUR QUESTION, COMPRESSED INTO DIFFERENT MEANINGS/);
    assert.match(fallback, /Outside pressure changed during descent/);
    assert.match(fallback, /Temperature may not have stayed fixed/);
    assert.match(fallback, /no world has been chosen/i);

    const legacyResult = await client.callTool({ name: "map_question", arguments: legacyMapArguments() });
    assert.equal(legacyResult.isError, undefined);
    const legacyBranches = (legacyResult.structuredContent as {
      branches?: Array<{ execution?: { status?: string; missingExperiment?: unknown } }>;
    } | undefined)?.branches ?? [];
    assert.equal(legacyBranches[0]?.execution?.status, "adapter_candidate");
    assert.equal(legacyBranches[0]?.execution?.missingExperiment, null);
    assert.equal(legacyBranches[1]?.execution?.status, "unsupported_useful");
    assert.ok(legacyBranches[1]?.execution?.missingExperiment);

    const probeBranch = mapArguments().branches[1]!;
    const probeResult = await client.callTool({
      name: "design_learning_probe",
      arguments: {
        sourceDocuments: [mapArguments().source],
        selectedBranch: {
          id: probeBranch.id,
          label: probeBranch.label,
          detail: probeBranch.detail,
          sourceAnchors: probeBranch.sourceAnchors,
          sourceNodeIds: probeBranch.sourceNodeIds,
        },
        probe: {
          id: "temperature-path-probe",
          title: "Does temperature history change the bottle response?",
          activityKind: "comparison",
          timeboxMinutes: 10,
          change: "Change only the bottle's temperature history during a matched pressure path.",
          holdFixed: ["Bottle material", "Starting volume", "Outside pressure path"],
          measure: "Record gas temperature and wall displacement at matched times.",
          separatingOutcomes: [
            {
              label: "Matched wall traces",
              observation: "The two wall traces remain alike despite different temperature histories.",
              interpretation: "Temperature history has little separating power in this bounded comparison.",
            },
            {
              label: "Separated wall traces",
              observation: "The wall traces separate while the outside pressure path remains matched.",
              interpretation: "Temperature history bears differently on the selected branch.",
            },
          ],
          limits: ["This comparison does not isolate every possible material response."],
          predictionPrompt: "Which trace pattern do you predict before looking at the measurements?",
          reflectionPrompt: "Which observation changed your interpretation of the temperature branch?",
          sourceNodeIds: [probeBranch.id],
        },
      },
    });
    assert.equal((probeResult.structuredContent as { playLabel?: string } | undefined)?.playLabel, "PLAY THIS");
  } finally {
    await client.close();
    await server.close();
  }
});

test("Web Standard Worker transport initializes and bounds request bodies", async () => {
  const widgets = loadWidgets();
  const initialize = await handleNoetherMcpRequest(new Request("https://noether.test/mcp", {
    method: "POST",
    headers: {
      "accept": "application/json, text/event-stream",
      "content-type": "application/json",
      "mcp-protocol-version": "2025-06-18",
    },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-06-18",
        capabilities: {},
        clientInfo: { name: "worker-test", version: "0.2.0" },
      },
    }),
  }), widgets);
  assert.equal(initialize.status, 200);
  assert.equal(initialize.headers.get("access-control-allow-origin"), "*");
  const initialized = await initialize.json() as { result?: { protocolVersion?: string } };
  assert.equal(initialized.result?.protocolVersion, "2025-06-18");

  const oversized = await handleNoetherMcpRequest(new Request("https://noether.test/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "x".repeat(MAX_MCP_BODY_BYTES + 1),
  }), widgets);
  assert.equal(oversized.status, 413);
  assert.match(await oversized.text(), /64 KiB/);

  const oversizedBatch = await handleNoetherMcpRequest(new Request("https://noether.test/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(Array.from({ length: MAX_MCP_BATCH_ITEMS + 1 }, (_, index) => ({
      jsonrpc: "2.0",
      id: index + 1,
      method: "ping",
    }))),
  }), widgets);
  assert.equal(oversizedBatch.status, 413);
  assert.match(await oversizedBatch.text(), /limited to four messages/);
});
