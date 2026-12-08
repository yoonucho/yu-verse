import { v5 as uuidv5 } from "uuid";

export type AutomationKind = "news" | "melon";

export const createAutomationId = (
  kind: AutomationKind,
  recordDate: string,
): string =>
  uuidv5(
    `${kind === "news" ? "daily-news-briefing" : "melon-top10"}-${recordDate}`,
    uuidv5.DNS,
  );
