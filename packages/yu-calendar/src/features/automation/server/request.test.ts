/** @jest-environment node */
import { readJsonBody } from "./request";

describe("readJsonBody", () => {
  it("rejects a body larger than the limit before parsing JSON", async () => {
    const request = new Request("https://calendar.example/api", {
      method: "POST",
      body: JSON.stringify({ value: "x".repeat(20) }),
    });
    await expect(readJsonBody(request, 10)).resolves.toEqual({
      ok: false,
      code: "BODY_TOO_LARGE",
    });
  });

  it("parses a bounded JSON body", async () => {
    const request = new Request("https://calendar.example/api", {
      method: "POST",
      body: JSON.stringify({ value: "ok" }),
    });
    await expect(readJsonBody(request, 64)).resolves.toEqual({
      ok: true,
      value: { value: "ok" },
    });
  });
});
