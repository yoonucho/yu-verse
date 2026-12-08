/** @jest-environment node */
jest.mock("@/lib/supabaseAdmin", () => ({
  createSupabaseAdminClient: jest.fn(),
}));

import { createSupabaseAdminClient } from "@/lib/supabaseAdmin";
import { handleMelonReadRequest } from "./handler";

const token = "a".repeat(40);
const createClientMock = createSupabaseAdminClient as jest.Mock;
const maybeSingle = jest.fn();
const eqAutomationKey = jest.fn(() => ({ maybeSingle }));
const eqId = jest.fn(() => ({ eq: eqAutomationKey }));
const select = jest.fn(() => ({ eq: eqId }));
const from = jest.fn(() => ({ select }));

const request = (url = "https://calendar.example/api/automation/melon?record_date=2026-11-29", authorization = `Bearer ${token}`) =>
  new Request(url, { headers: { authorization } });

describe("handleMelonReadRequest", () => {
  beforeEach(() => {
    process.env.AUTOMATION_API_TOKEN = token;
    maybeSingle.mockReset().mockResolvedValue({
      data: { extendedProps: { description: "TOP10 설명" } },
      error: null,
    });
    eqAutomationKey.mockClear();
    eqId.mockClear();
    select.mockClear();
    from.mockClear();
    createClientMock.mockReset().mockReturnValue({ from });
  });

  it("returns only the description for the deterministic Melon row", async () => {
    const response = await handleMelonReadRequest(request());

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ ok: true, description: "TOP10 설명" });
    expect(from).toHaveBeenCalledWith("yu_calendar");
    expect(select).toHaveBeenCalledWith("extendedProps");
    expect(eqId).toHaveBeenCalledWith("id", "1ef70af4-6545-5424-ad40-ddcf53eb2316");
    expect(eqAutomationKey).toHaveBeenCalledWith("automation_key", "melon:2026-11-29");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects invalid dates and missing credentials before database access", async () => {
    const invalidDate = await handleMelonReadRequest(
      request("https://calendar.example/api/automation/melon?record_date=2026-02-30"),
    );
    const unauthorized = await handleMelonReadRequest(request(undefined, ""));

    expect(invalidDate.status).toBe(400);
    expect(unauthorized.status).toBe(401);
    expect(from).not.toHaveBeenCalled();
  });
});
