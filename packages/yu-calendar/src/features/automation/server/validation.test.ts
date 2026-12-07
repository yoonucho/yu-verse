import { validateMelonPayload, validateNewsPayload } from "./validation";

const newsPayload = {
  record_date: "2026-11-29",
  title: "뉴스 브리핑",
  start: "2026-11-29T08:42:00+09:00",
  extendedProps: {
    description: "본문 생략",
    briefing: {
      summary: "오늘의 요약",
      items: [
        {
          category: "사회",
          headline: "예시 기사",
          url: "https://example.org/news",
        },
      ],
    },
  },
};

const melonPayload = {
  record_date: "2026-11-29",
  title: "2026-11-29 멜론 TOP10",
  start: "2026-11-29T15:00:00+09:00",
  extendedProps: {
    description: "곡 목록 생략",
    source: "melon",
    type: "chart",
  },
};

describe("automation payload validation", () => {
  it("accepts the existing news event shape without an ID", () => {
    expect(validateNewsPayload(newsPayload)).toEqual(newsPayload);
  });

  it("rejects IDs, end dates, and arbitrary event properties", () => {
    expect(validateNewsPayload({ ...newsPayload, id: "caller-id" })).toBeNull();
    expect(validateNewsPayload({ ...newsPayload, end: null })).toBeNull();
  });

  it("rejects non-HTTP(S) news links", () => {
    const invalid = {
      ...newsPayload,
      extendedProps: {
        ...newsPayload.extendedProps,
        briefing: {
          ...newsPayload.extendedProps.briefing,
          items: [
            { ...newsPayload.extendedProps.briefing.items[0], url: "javascript:alert(1)" },
          ],
        },
      },
    };
    expect(validateNewsPayload(invalid)).toBeNull();
  });

  it("requires news start to belong to the KST record date", () => {
    expect(
      validateNewsPayload({
        ...newsPayload,
        start: "2026-11-28T23:59:00+09:00",
      }),
    ).toBeNull();
  });

  it("accepts the existing Melon event shape at KST 15:00", () => {
    expect(validateMelonPayload(melonPayload)).toEqual(melonPayload);
  });

  it("rejects Melon rows with a different KST time", () => {
    expect(
      validateMelonPayload({
        ...melonPayload,
        start: "2026-11-29T14:59:00+09:00",
      }),
    ).toBeNull();
  });
});
