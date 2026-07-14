import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";

import { CANONICAL_INTERPRETATION } from "../../app/lib/noether/fixtures.ts";
import { createNoetherServer } from "../server.ts";

test("MCP server advertises the ordered learner-first tool surface and iframe resource", async () => {
  const widgetHtml = readFileSync(new URL("../public/noether-widget.html", import.meta.url), "utf8");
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
