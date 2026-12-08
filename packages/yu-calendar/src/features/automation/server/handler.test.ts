/** @jest-environment node */
jest.mock("@/lib/supabaseAdmin", () => ({
  createSupabaseAdminClient: jest.fn(),
}));

import { createSupabaseAdminClient } from "@/lib/supabaseAdmin";
import { handleAutomationRequest } from "./handler";

const token = "a".repeat(40);
const newsPayload = {
  record_date: "2026-11-29",
  title: "뉴스 브리핑",
  start: "2026-11-29T08:42:00+09:00",
  extendedProps: {
    description: "뉴스 본문",
    briefing: { summary: "요약", items: [] },
  },
};
const melonPayload = {
  record_date: "2026-11-29",
  title: "2026-11-29 멜론 TOP10",
  start: "2026-11-29T15:00+09:00",
  extendedProps: {
    description: "곡 목록 생략",
    source: "melon",
    type: "chart",
  },
};

const mockRpc = jest.fn();
const createClientMock = createSupabaseAdminClient as jest.Mock;

const request = (
  payload: unknown = newsPayload,
  authorization = `Bearer ${token}`,
  contentType = "application/json",
) =>
  new Request("https://calendar.example/api/automation/news", {
    method: "POST",
    headers: { authorization, "content-type": contentType },
    body: JSON.stringify(payload),
  });

describe("handleAutomationRequest", () => {
  beforeEach(() => {
    process.env.AUTOMATION_API_TOKEN = token;
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
    mockRpc.mockReset().mockResolvedValue({ data: true, error: null });
    createClientMock.mockReset().mockReturnValue({ rpc: mockRpc });
  });

  afterEach(() => jest.restoreAllMocks());

  it("generates the legacy UUID and persists validated news", async () => {
    const response = await handleAutomationRequest(request(), "news");

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      id: "81eb4d29-a920-5521-bc12-af4bdc2567c4",
    });
    expect(mockRpc).toHaveBeenCalledWith("upsert_automation_event", {
      p_id: "81eb4d29-a920-5521-bc12-af4bdc2567c4",
      p_automation_key: "news:2026-11-29",
      p_title: "뉴스 브리핑",
      p_start: "2026-11-29T08:42:00+09:00",
      p_end: null,
      p_extended_props: newsPayload.extendedProps,
    });
  });

  it("rejects missing or incorrect bearer credentials before database access", async () => {
    const response = await handleAutomationRequest(
      request(newsPayload, "Bearer wrong-token"),
      "news",
    );

    expect(response.status).toBe(401);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns service unavailable if the automation token is not configured", async () => {
    delete process.env.AUTOMATION_API_TOKEN;

    const response = await handleAutomationRequest(request(), "news");

    expect(response.status).toBe(503);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns service unavailable when server credentials are missing", async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    createClientMock.mockReturnValue(null);

    const response = await handleAutomationRequest(request(), "news");

    expect(response.status).toBe(503);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("rejects caller supplied identifiers and unsupported content types", async () => {
    const invalid = await handleAutomationRequest(
      request({ ...newsPayload, id: "caller-id" }),
      "news",
    );
    const unsupported = await handleAutomationRequest(
      request(newsPayload, `Bearer ${token}`, "text/plain"),
      "news",
    );

    expect(invalid.status).toBe(422);
    expect(unsupported.status).toBe(415);
    expect(mockRpc).not.toHaveBeenCalled();
  });

  it("returns conflict rather than overwriting an unmarked existing row", async () => {
    mockRpc.mockResolvedValue({ data: false, error: null });

    const response = await handleAutomationRequest(request(), "news");

    expect(response.status).toBe(409);
    expect(mockRpc).toHaveBeenCalledTimes(1);
  });

  it("persists the existing Melon row shape with its deterministic UUID", async () => {
    const response = await handleAutomationRequest(
      request(melonPayload),
      "melon",
    );

    expect(response.status).toBe(200);
    expect(mockRpc).toHaveBeenCalledWith("upsert_automation_event", {
      p_id: "1ef70af4-6545-5424-ad40-ddcf53eb2316",
      p_automation_key: "melon:2026-11-29",
      p_title: melonPayload.title,
      p_start: melonPayload.start,
      p_end: null,
      p_extended_props: melonPayload.extendedProps,
    });
  });

  it("does not expose database errors in the response", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    mockRpc.mockResolvedValue({ data: null, error: new Error("sensitive detail") });

    const response = await handleAutomationRequest(request(), "news");

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      code: "SERVICE_UNAVAILABLE",
    });
    expect(log).toHaveBeenCalledWith("Automation event persistence failed", {
      kind: "news",
    });
  });

  it("returns a safe response when the database request rejects", async () => {
    const log = jest.spyOn(console, "error").mockImplementation(() => {});
    mockRpc.mockRejectedValue(new Error("sensitive transport detail"));

    const response = await handleAutomationRequest(request(), "news");

    expect(response.status).toBe(503);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      code: "SERVICE_UNAVAILABLE",
    });
    expect(log).toHaveBeenCalledWith("Automation event persistence failed", {
      kind: "news",
    });
  });
});
