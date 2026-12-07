import { render, screen } from "@testing-library/react";
import EventViewer from "./EventViewer";

jest.mock("./EventActions", () => ({ __esModule: true, default: () => null }));

const makeEvent = (url: string) => ({
  id: "event-1",
  title: "뉴스 브리핑",
  startStr: "2026-11-29T08:42:00+09:00",
  endStr: "",
  extendedProps: {
    description: "본문",
    briefing: {
      summary: "브리핑 요약",
      items: [{ category: "사회", headline: "기사 제목", url }],
    },
  },
});

describe("EventViewer briefing links", () => {
  it("keeps existing HTTPS briefing links working", () => {
    render(
      <EventViewer event={makeEvent("https://example.org/news")} onEdit={() => {}} onDelete={() => {}} />,
    );

    expect(screen.getByText("브리핑 요약")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "기사 제목" })).toHaveAttribute(
      "href",
      "https://example.org/news",
    );
  });

  it("renders unsafe briefing URLs as plain text", () => {
    render(
      <EventViewer event={makeEvent("javascript:alert(1)")} onEdit={() => {}} onDelete={() => {}} />,
    );

    expect(screen.getByText("기사 제목")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "기사 제목" })).not.toBeInTheDocument();
  });
});
