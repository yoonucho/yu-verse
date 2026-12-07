import { handleAutomationRequest } from "@/features/automation/server/handler";

export const runtime = "nodejs";
export const POST = (request: Request) =>
  handleAutomationRequest(request, "melon");
