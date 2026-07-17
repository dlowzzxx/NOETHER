import { handleNoetherMcpRequest } from "../../../../mcp/worker-handler";
import noetherWidgetHtml from "../../../worker/noether-widget.html?raw";

function dispatch(request: Request): Promise<Response> {
  return handleNoetherMcpRequest(request, noetherWidgetHtml);
}

export const GET = dispatch;
export const POST = dispatch;
export const DELETE = dispatch;
export const OPTIONS = dispatch;
