import {
  handleAutomationRequest,
  handleMelonReadRequest,
} from "@/features/automation/server/handler";

export const runtime = "nodejs";
export const POST = (request: Request) =>
  handleAutomationRequest(request, "melon");
export const GET = (request: Request) => handleMelonReadRequest(request);
