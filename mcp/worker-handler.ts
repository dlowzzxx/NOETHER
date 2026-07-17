import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { CfWorkerJsonSchemaValidator } from "@modelcontextprotocol/sdk/validation/cfworker";

import { createNoetherServer, type NoetherWidgetBundle } from "./server.ts";

export const MAX_MCP_BODY_BYTES = 64 * 1024;
export const MAX_MCP_BATCH_ITEMS = 4;

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "content-type, mcp-session-id, last-event-id, mcp-protocol-version",
  "Access-Control-Expose-Headers": "Mcp-Session-Id, MCP-Protocol-Version",
};

function withCors(response: Response): Response {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(CORS_HEADERS)) headers.set(name, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

function requestRejected(message: string, status: number): Response {
  return withCors(new Response(JSON.stringify({
    jsonrpc: "2.0",
    id: null,
    error: { code: -32600, message },
  }), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  }));
}

async function validateTransportEnvelope(request: Request): Promise<Response | null> {
  if (request.method !== "POST") return null;
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_MCP_BODY_BYTES) {
    return requestRejected("NOETHER MCP request exceeds the 64 KiB limit.", 413);
  }

  const body = await request.clone().arrayBuffer();
  if (body.byteLength > MAX_MCP_BODY_BYTES) {
    return requestRejected("NOETHER MCP request exceeds the 64 KiB limit.", 413);
  }

  try {
    const payload: unknown = JSON.parse(new TextDecoder().decode(body));
    if (Array.isArray(payload) && payload.length > MAX_MCP_BATCH_ITEMS) {
      return requestRejected("NOETHER MCP batches are limited to four messages.", 413);
    }
  } catch {
    // The MCP transport owns the protocol-shaped parse error. This guard only
    // limits resource use before the request reaches it.
  }
  return null;
}

export async function handleNoetherMcpRequest(
  request: Request,
  widgets: NoetherWidgetBundle,
): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }

  const rejected = await validateTransportEnvelope(request);
  if (rejected) return rejected;

  const server = createNoetherServer(widgets, {
    jsonSchemaValidator: new CfWorkerJsonSchemaValidator(),
  });
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  try {
    await server.connect(transport);
    return withCors(await transport.handleRequest(request));
  } catch (error) {
    console.error("NOETHER MCP Worker request failed", error);
    return withCors(new Response("Internal server error", { status: 500 }));
  }
}
