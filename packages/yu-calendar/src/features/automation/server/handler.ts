import { createSupabaseAdminClient } from "@/lib/supabaseAdmin";
import { createAutomationId, type AutomationKind } from "./id";
import { isValidAutomationToken } from "./auth";
import { readJsonBody } from "./request";
import { validateMelonPayload, validateNewsPayload } from "./validation";

const MAX_BODY_BYTES = 64 * 1024;

const jsonResponse = (
  body: Record<string, unknown>,
  status: number,
  headers: HeadersInit = {},
) => {
  const responseHeaders = new Headers(headers);
  responseHeaders.set("Cache-Control", "no-store");
  return Response.json(body, { status, headers: responseHeaders });
};

const errorResponse = (code: string, status: number, headers?: HeadersInit) =>
  jsonResponse({ ok: false, code }, status, headers);

export const handleAutomationRequest = async (
  request: Request,
  kind: AutomationKind,
): Promise<Response> => {
  const configuredToken = process.env.AUTOMATION_API_TOKEN;
  if (!configuredToken || configuredToken.length < 32) {
    return errorResponse("SERVICE_UNAVAILABLE", 503);
  }

  const authorization = request.headers.get("authorization") ?? "";
  const suppliedToken = /^Bearer\s+(\S+)$/i.exec(authorization)?.[1] ?? null;
  if (!isValidAutomationToken(suppliedToken, configuredToken)) {
    return errorResponse("UNAUTHORIZED", 401, {
      "WWW-Authenticate": "Bearer",
    });
  }

  if (
    request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !==
    "application/json"
  ) {
    return errorResponse("UNSUPPORTED_MEDIA_TYPE", 415);
  }

  const body = await readJsonBody(request, MAX_BODY_BYTES);
  if (body.ok === false) {
    return body.code === "BODY_TOO_LARGE"
      ? errorResponse(body.code, 413)
      : errorResponse("INVALID_JSON", 400);
  }

  const payload =
    kind === "news"
      ? validateNewsPayload(body.value)
      : validateMelonPayload(body.value);
  if (!payload) return errorResponse("INVALID_PAYLOAD", 422);

  const id = createAutomationId(kind, payload.record_date);
  try {
    const supabase = createSupabaseAdminClient();
    if (!supabase) return errorResponse("SERVICE_UNAVAILABLE", 503);

    const { data, error } = await supabase.rpc("upsert_automation_event", {
      p_id: id,
      p_automation_key: `${kind}:${payload.record_date}`,
      p_title: payload.title,
      p_start: payload.start,
      p_end: null,
      p_extended_props: payload.extendedProps,
    });

    if (error) throw error;
    if (!data) return errorResponse("AUTOMATION_CONFLICT", 409);

    return jsonResponse({ ok: true, id }, 200);
  } catch {
    console.error("Automation event persistence failed", { kind });
    return errorResponse("SERVICE_UNAVAILABLE", 503);
  }
};

export const handleMelonReadRequest = async (request: Request): Promise<Response> => {
  const configuredToken = process.env.AUTOMATION_API_TOKEN;
  if (!configuredToken || configuredToken.length < 32) {
    return errorResponse("SERVICE_UNAVAILABLE", 503);
  }

  const authorization = request.headers.get("authorization") ?? "";
  const suppliedToken = /^Bearer\s+(\S+)$/i.exec(authorization)?.[1] ?? null;
  if (!isValidAutomationToken(suppliedToken, configuredToken)) {
    return errorResponse("UNAUTHORIZED", 401, { "WWW-Authenticate": "Bearer" });
  }

  const url = new URL(request.url);
  const dates = url.searchParams.getAll("record_date");
  const recordDate = dates[0];
  let queryKeyCount = 0;
  url.searchParams.forEach(() => queryKeyCount++);
  if (
    dates.length !== 1 ||
    queryKeyCount !== 1 ||
    !recordDate ||
    !/^\d{4}-\d{2}-\d{2}$/.test(recordDate) ||
    Number.isNaN(Date.parse(`${recordDate}T00:00:00.000Z`)) ||
    !new Date(`${recordDate}T00:00:00.000Z`).toISOString().startsWith(recordDate)
  ) return errorResponse("INVALID_RECORD_DATE", 400);

  try {
    const supabase = createSupabaseAdminClient();
    if (!supabase) return errorResponse("SERVICE_UNAVAILABLE", 503);

    const { data, error } = await supabase
      .from("yu_calendar")
      .select("extendedProps")
      .eq("id", createAutomationId("melon", recordDate))
      .eq("automation_key", `melon:${recordDate}`)
      .maybeSingle();

    if (error) throw error;
    if (!data) return errorResponse("EVENT_NOT_FOUND", 404);

    const props = data.extendedProps;
    if (
      typeof props !== "object" || props === null || Array.isArray(props) ||
      typeof props.description !== "string"
    ) return errorResponse("INVALID_STORED_EVENT", 500);

    return jsonResponse({ ok: true, description: props.description }, 200);
  } catch {
    console.error("Automation event lookup failed", { kind: "melon" });
    return errorResponse("SERVICE_UNAVAILABLE", 503);
  }
};
