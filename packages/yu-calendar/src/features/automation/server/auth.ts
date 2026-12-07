import { createHash, timingSafeEqual } from "node:crypto";

export const isValidAutomationToken = (
  suppliedToken: string | null,
  configuredToken: string | undefined,
): boolean => {
  if (
    !suppliedToken ||
    !configuredToken ||
    suppliedToken.length < 32 ||
    configuredToken.length < 32
  ) return false;

  const suppliedHash = createHash("sha256").update(suppliedToken).digest();
  const configuredHash = createHash("sha256").update(configuredToken).digest();
  return timingSafeEqual(suppliedHash, configuredHash);
};
