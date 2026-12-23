import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath } from "node:url";

import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

import { createNoetherServer } from "./server.ts";

const MCP_PATH = "/mcp";
const widgets = {
  legacyLedgerHtml: readFileSync(
    fileURLToPath(new URL("../app/worker/noether-widget.html", import.meta.url)),
    "utf8",
  ),
  questionMapHtml: readFileSync(
    fileURLToPath(new URL("../app/worker/question-map-widget.html", import.meta.url)),
    "utf8",
  ),
};

export function startHttpServer(port = Number(process.env.PORT ?? 8787)) {
  const httpServer = createServer(async (req, res) => {
    if (!req.url) {
      res.writeHead(400).end("Missing URL");
      return;
    }
    const url = new URL(req.url, `http://${req.headers.host ?? "localhost"}`);
    if (req.method === "OPTIONS" && (url.pathname === MCP_PATH || url.pathname.startsWith(`${MCP_PATH}/`))) {
      res.writeHead(204, {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, GET, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "content-type, mcp-session-id, last-event-id, mcp-protocol-version",
        "Access-Control-Expose-Headers": "Mcp-Session-Id, MCP-Protocol-Version",
      });
      res.end();
      return;
    }
    if (req.method === "GET" && url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/plain; charset=utf-8" }).end("NOETHER MCP companion");
      return;
    }
    const allowedMethods = new Set(["POST", "GET", "DELETE"]);
    if (
      (url.pathname === MCP_PATH || url.pathname.startsWith(`${MCP_PATH}/`))
      && req.method
      && allowedMethods.has(req.method)
    ) {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Access-Control-Expose-Headers", "Mcp-Session-Id, MCP-Protocol-Version");
      const server = createNoetherServer(widgets);
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
        enableJsonResponse: true,
      });
      res.on("close", () => {
        transport.close();
        server.close();
      });
      try {
        await server.connect(transport);
        await transport.handleRequest(req, res);
      } catch (error) {
        console.error("NOETHER MCP request failed", error);
        if (!res.headersSent) res.writeHead(500).end("Internal server error");
      }
      return;
    }
    res.writeHead(404).end("Not Found");
  });
  return httpServer.listen(port, () => {
    console.log(`NOETHER MCP companion listening on http://localhost:${port}${MCP_PATH}`);
  });
}

startHttpServer();
