# Evidence 046 — public Sites deployment

Date: 2026-07-16  
Release commit: `923388633a87d09329c0dd2eef9151c07d4c7384`  
Public origin: <https://noether-intuition-lab.aanisakrasniqi.chatgpt.site>  
Sites version: 3  
Deployment: `appgdep_6a58cb2b57c48191b75dd8ddd2154c5b`  
Access: `public`, policy revision 2

## Exact-source chain

The exact validated branch head was pushed to the existing Sites source repository. The Sites
packaging helper staged that build with its hosting metadata. The saved version records the same
40-character commit SHA. The deployment reached `succeeded` before access was changed to public.
The prior private version was not promoted as release evidence.

## Public smoke

One bounded, account-free HTTP check returned 200 for:

- `/`, `/cosmos`, `/lab`, `/conservation`, and `/mission`;
- `/data/pinn/evidence/manifest.v1.json`;
- `/data/artemis-ii/manifest.json`;
- `/og.png`; and
- a JSON-RPC `initialize` POST to `/mcp` using MCP protocol `2025-06-18`.

The deployed root was also opened successfully in the Codex in-app browser with title
`NOETHER — The Museum of Testable Answers`.

## Boundary

This closes public hosting only. It does not claim a genuine hosted GPT-5.6 run, Developer Mode app
connection, learner observations, `/feedback` Session ID, owner incognito/assistive-technology
acceptance, video evidence, repository visibility, or Devpost completion. No API key, ChatGPT
credential, API spend, or private learner material was used.
