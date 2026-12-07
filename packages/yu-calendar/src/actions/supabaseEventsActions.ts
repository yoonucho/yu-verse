"use server";

import createServerSupabaseClient from "@/lib/supabaseServer";
import { endOfDay, format, startOfDay } from "date-fns";
import { Database, TablesInsert, TablesUpdate } from "../../types_db";

export type YuCalendarRow = Database["public"]["Tables"]["yu_calendar"]["Row"];
export type YuCalendarRowInsert = TablesInsert<"yu_calendar">;
export type YuCalendarRowUpdate = TablesUpdate<"yu_calendar">;

export const fetchEventsFromSupabase = async (): Promise<YuCalendarRow[]> => {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase.from("yu_calendar").select("*");
  if (error) {
    console.error("Calendar events could not be fetched");
    return [];
  }

  return data;
};

export const addEventToSupabase = async (
  event: YuCalendarRowInsert
): Promise<void> => {
  const supabase = createServerSupabaseClient();
  const { data, error } = await supabase
    .from("yu_calendar" as const)
    .insert([event]);
  if (error) {
    throw new Error("Calendar event could not be added");
  }
  return data;
};

export const updateEventToSupabase = async (
  event: YuCalendarRowUpdate
): Promise<void> => {
  const supabase = createServerSupabaseClient();

  const { data, error } = await supabase
    .from("yu_calendar" as const)
    .update({
      ...event,
      start: event.start,
      end: event.end,
    })
    .eq("id", event.id);
  if (error) {
    throw new Error("Calendar event could not be updated");
  }
  return data;
};

export const deleteEventFromSupabase = async (
  eventId: string
): Promise<void> => {
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from("yu_calendar")
    .delete()
    .eq("id", eventId);

  if (error) {
    throw new Error("Calendar event could not be deleted");
  }

  return data;
};

// 이벤트 시작일 종료일로 필터링 후 가져오는 함수
export const fetchEventsByDateRange = async (
  startDate: string,
  endDate: string
): Promise<YuCalendarRow[]> => {
  const supabase = createServerSupabaseClient();

  // 시작일과 종료일을 date-fns 라이브러리로 처리
  const startOfDayDate = startOfDay(new Date(startDate));
  const endOfDayDate = endOfDay(new Date(endDate));

  // 날짜를 ISO 문자열로 변환
  const startISODateStr = format(
    startOfDayDate,
    "yyyy-MM-dd'T'HH:mm:ss.SSSxxx"
  );
  const endISODateStr = format(endOfDayDate, "yyyy-MM-dd'T'HH:mm:ss.SSSxxx");

  const { data, error } = await supabase
    .from("yu_calendar")
    .select("*")
    .gte("start", startDate)
    .lte("start", endISODateStr)
    .or(`end.is.null,end.gte.${startISODateStr},end.lte.${endISODateStr}`)
    .order("start", { ascending: true });

  if (error) {
    console.error("Calendar events could not be fetched by date range");
    throw new Error("이벤트를 가져오는 중 오류가 발생했습니다.");
  }

  // console.log("Fetched events:", data);
  return data as YuCalendarRow[];
};

// Supabase 프로젝트를 깨우기 위한 간단한 쿼리 함수
export const keepAliveToSupabase = async (): Promise<void> => {
  const supabase = await createServerSupabaseClient();
  // yu_calendar 테이블에서 아무거나 1개만 조회
  const { error } = await supabase
    .from("yu_calendar")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Calendar keep-alive query failed");
    return;
  }
};
