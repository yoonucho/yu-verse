type NewsItem = { category: string; headline: string; url: string };

export type NewsPayload = {
  record_date: string;
  title: string;
  start: string;
  extendedProps: {
    description: string;
    briefing: { summary: string; items: NewsItem[] };
  };
};

export type MelonPayload = {
  record_date: string;
  title: string;
  start: string;
  extendedProps: { description: string; source: string; type: string };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const hasOnlyKeys = (value: Record<string, unknown>, keys: string[]) =>
  Object.keys(value).every((key) => keys.includes(key));

const isDate = (value: unknown): value is string =>
  typeof value === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) &&
  new Date(`${value}T00:00:00.000Z`).toISOString().startsWith(value);

const isText = (value: unknown, max: number): value is string =>
  typeof value === "string" &&
  value.trim().length > 0 &&
  value.length <= max &&
  !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/.test(value);

const kstParts = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.valueOf())) return null;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  return Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
};

const isMinuteTimestamp = (value: unknown, recordDate: string): value is string => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::00(?:\.000)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(value)
  ) return false;
  const parts = kstParts(value);
  return Boolean(parts && `${parts.year}-${parts.month}-${parts.day}` === recordDate);
};

const validNewsItems = (value: unknown): value is NewsItem[] => {
  if (!Array.isArray(value) || value.length > 20) return false;
  return value.every((item) => {
    if (
      !isRecord(item) ||
      !hasOnlyKeys(item, ["category", "headline", "url"]) ||
      !isText(item.category, 40) ||
      !isText(item.headline, 300) ||
      typeof item.url !== "string" ||
      item.url.length > 2048
    ) return false;
    try {
      const url = new URL(item.url);
      return ["http:", "https:"].includes(url.protocol) &&
        Boolean(url.hostname) && !url.username && !url.password;
    } catch {
      return false;
    }
  });
};

export const validateNewsPayload = (value: unknown): NewsPayload | null => {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ["record_date", "title", "start", "extendedProps"]) ||
    !isDate(value.record_date) ||
    !isText(value.title, 150) ||
    !isMinuteTimestamp(value.start, value.record_date) ||
    !isRecord(value.extendedProps) ||
    !hasOnlyKeys(value.extendedProps, ["description", "briefing"]) ||
    typeof value.extendedProps.description !== "string" ||
    value.extendedProps.description.length > 20000 ||
    !isRecord(value.extendedProps.briefing) ||
    !hasOnlyKeys(value.extendedProps.briefing, ["summary", "items"]) ||
    typeof value.extendedProps.briefing.summary !== "string" ||
    value.extendedProps.briefing.summary.length > 2000 ||
    !validNewsItems(value.extendedProps.briefing.items)
  ) return null;

  return value as NewsPayload;
};

export const validateMelonPayload = (value: unknown): MelonPayload | null => {
  if (
    !isRecord(value) ||
    !hasOnlyKeys(value, ["record_date", "title", "start", "extendedProps"]) ||
    !isDate(value.record_date) ||
    !isText(value.title, 150) ||
    !value.title.includes(value.record_date) ||
    !isMinuteTimestamp(value.start, value.record_date) ||
    !isRecord(value.extendedProps) ||
    !hasOnlyKeys(value.extendedProps, ["description", "source", "type"]) ||
    typeof value.extendedProps.description !== "string" ||
    value.extendedProps.description.length > 20000 ||
    !isText(value.extendedProps.source, 100) ||
    !isText(value.extendedProps.type, 100)
  ) return null;

  const parts = kstParts(value.start);
  if (!parts || parts.hour !== "15" || parts.minute !== "00") return null;
  return value as MelonPayload;
};
