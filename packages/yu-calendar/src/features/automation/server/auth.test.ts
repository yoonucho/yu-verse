import { isValidAutomationToken } from "./auth";

describe("isValidAutomationToken", () => {
  it("compares equal-length bearer secrets without exposing them", () => {
    expect(isValidAutomationToken("a".repeat(40), "a".repeat(40))).toBe(true);
    expect(isValidAutomationToken("a".repeat(40), "b".repeat(40))).toBe(false);
    expect(isValidAutomationToken("short", "short")).toBe(false);
    expect(isValidAutomationToken(null, "a".repeat(40))).toBe(false);
  });
});
