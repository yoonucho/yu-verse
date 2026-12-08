import { createAutomationId } from "./id";

describe("createAutomationId", () => {
  it("matches the existing deterministic news UUID", () => {
    expect(createAutomationId("news", "2026-11-29")).toBe(
      "81eb4d29-a920-5521-bc12-af4bdc2567c4",
    );
  });

  it("matches the existing deterministic Melon UUID", () => {
    expect(createAutomationId("melon", "2026-11-29")).toBe(
      "1ef70af4-6545-5424-ad40-ddcf53eb2316",
    );
  });
});
