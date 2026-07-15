import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { CANONICAL_INTERPRETATION } from "../../app/lib/noether/fixtures.ts";
import { createNoetherServer } from "../server.ts";
import {
  MAX_MCP_BATCH_ITEMS,
  MAX_MCP_BODY_BYTES,
  handleNoetherMcpRequest,
} from "../worker-handler.ts";

test("MCP server advertises the ordered learner-first tool surface and iframe resource", async () => {
  const widgetHtml = readFileSync(new URL("../../app/worker/noether-widget.html", import.meta.url), "utf8");
  const server = createNoetherServer(widgetHtml);
  const client = new Client({ name: "noether-test-client", version: "0.1.0" });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  try {
    const tools = await client.listTools();
    assert.deepEqual(
      tools.tools.map((tool) => tool.name),
      [
        "propose_interpretations",
        "compile_committed_world",
        "run_deterministic_experiment",
        "propose_semantic_revision",
      ],
    );
    for (const tool of tools.tools) {
      assert.match(tool.description ?? "", /learner|Learner/);
      assert.equal(tool.annotations?.openWorldHint, false);
    }

    const resources = await client.listResources();
    assert.equal(resources.resources.length, 1);
    assert.equal(resources.resources[0]?.uri, "ui://noether/hypothesis-ledger.html");
    const resource = await client.readResource({ uri: "ui://noether/hypothesis-ledger.html" });
    assert.match(resource.contents[0]?.mimeType ?? "", /^text\/html/);

    const result = await client.callTool({
      name: "propose_interpretations",
      arguments: {
        hypothesis: CANONICAL_INTERPRETATION.utterance,
        thoughtUnits: CANONICAL_INTERPRETATION.thoughtUnits,
        thoughtLinks: CANONICAL_INTERPRETATION.thoughtLinks,
        ambiguityStatus: CANONICAL_INTERPRETATION.ambiguityStatus,
        candidates: CANONICAL_INTERPRETATION.candidates,
        clarifyingQuestion: CANONICAL_INTERPRETATION.clarifyingQuestion,
      },
    });
    assert.equal(result.isError, undefined);
    assert.equal(
      (result.structuredContent as { stage?: string } | undefined)?.stage,
      "interpretations_proposed",
    );
  } finally {
    await client.close();
    await server.close();
  }
});

test("Web Standard Worker transport initializes and bounds request bodies", async () => {
  const widgetHtml = readFileSync(new URL("../../app/worker/noether-widget.html", import.meta.url), "utf8");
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
        clientInfo: { name: "worker-test", version: "0.1.0" },
      },
    }),
  }), widgetHtml);
  assert.equal(initialize.status, 200);
  assert.equal(initialize.headers.get("access-control-allow-origin"), "*");
  const initialized = await initialize.json() as { result?: { protocolVersion?: string } };
  assert.equal(initialized.result?.protocolVersion, "2025-06-18");

  const oversized = await handleNoetherMcpRequest(new Request("https://noether.test/mcp", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "x".repeat(MAX_MCP_BODY_BYTES + 1),
  }), widgetHtml);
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
  }), widgetHtml);
  assert.equal(oversizedBatch.status, 413);
  assert.match(await oversizedBatch.text(), /limited to four messages/);
});
