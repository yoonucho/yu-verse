# 사이드프로젝트 - YU 캘린더

https://github.com/user-attachments/assets/9afc5765-c71f-4e6f-b8b3-eb1dbe61fd11

공휴일과 개인 일정, OpenClaw가 등록하는 뉴스 브리핑·멜론 TOP10 이벤트를 날짜별 캘린더에서 확인할 수 있습니다. 개인 일정의 생성·조회·수정·삭제는 Supabase에 저장하고, 캘린더와 팝업의 UI 상태는 Zustand로 관리합니다. OpenClaw는 인증된 자동화 API를 통해 이벤트를 등록하며, 멜론 발송 작업은 API에서 해당 날짜의 설명을 조회합니다.

## 주요 기능

- **캘린더 뷰 및 이벤트 관리 (FullCalendar)**: 직관적인 캘린더 UI 상에서 일정 등록, 수정, 삭제 및 기간별 뷰 제공
- **메인 캘린더 이벤트 팝업 기능 구현**: 캘린더 내 이벤트 클릭 시 상세 정보 및 조작 팝업 제공 (Zustand 스토어 기반 UI 제어)
- **공휴일, 이벤트 날짜 검색 기능 구현**: Nager.Date API와 연동해 공휴일 정보를 제공하고, 특정 타겟 요일/이벤트 날짜를 빠르게 찾는 Result Info 전용 페이지 도입
- **상태 분리 및 로딩 최적화**: 이벤트, 공휴일, 로딩, 메뉴 등 다양한 데이터 및 UI 상태를 Zustand 스토어로 세분화하여 관리
- **OpenClaw 자동화 연동**: 뉴스 브리핑과 멜론 TOP10 데이터를 전용 API로 받아 날짜별 캘린더 이벤트로 등록

## 개발 환경 및 기술 스택

[![StackShare](http://img.shields.io/badge/tech-stack-0690fa.svg?style=flat)](https://stackshare.io/yoonucho/yu-calendar)

- **Node.js** : 로컬 버전 고정 없음 (현재 개발 환경 24.19.0), Vercel 빌드 및 런타임 26.x
- **Framework** : Next.js 14
- **Language** : TypeScript
- **Database** : Supabase (JavaScript client v2)
- **State Management** : Zustand
- **Major Libraries** : `@fullcalendar/react`, `date-fns`, `react-datepicker`
- **외부 연동** : Nager.Date 공휴일 API와 OpenClaw Python 자동화 작업을 연동합니다. OpenClaw는 인증된 API로 뉴스 브리핑·멜론 TOP10 이벤트를 등록하며, YU Calendar 저장소 외부에서 실행됩니다.
- **상세기술스택** : (https://stackshare.io/yoonucho/yu-calendar)

## 아키텍처 및 데이터 흐름

- **Zustand 전역 상태 관리**: `useEventStore`, `useHolidayStore`, `usePopupStore` 등 도메인과 UI 역할별로 스토어를 나누어 이벤트, 공휴일, 팝업 상태를 관리
- **캘린더 CRUD**: Next.js Server Actions(`src/actions/supabaseEventsActions.ts`)에서 Supabase를 조회·등록·수정·삭제하고, FullCalendar 이벤트 타입과 DB 행 타입을 매핑
- **OpenClaw 자동 등록**: 외부 Python 작업이 `POST /api/automation/news` 또는 `POST /api/automation/melon`을 호출. Route Handler가 Bearer 토큰, 요청 형식과 크기를 검증하고 날짜 기반 UUIDv5를 생성한 뒤 서버 전용 Supabase 클라이언트로 RPC를 호출해 멱등 등록
- **권한 경계**: 자동화 API는 서버 전용 `SUPABASE_SERVICE_ROLE_KEY`와 `AUTOMATION_API_TOKEN`을 사용합니다. 두 값은 브라우저용 환경변수로 노출하지 않습니다.

```mermaid
flowchart LR
  Browser[캘린더 브라우저] --> Actions[Server Actions]
  Actions --> CalendarDB[(Supabase yu_calendar)]
  OpenClaw[OpenClaw Python 작업] -->|Bearer 인증 POST| Routes[Automation Route Handlers]
  Routes --> Validate[요청 검증 및 UUIDv5 생성]
  Validate --> RPC[service_role 전용 upsert RPC]
  RPC --> CalendarDB
```

## API 및 외부 연동

- [Nager.Date API (공휴일 데이터)](https://date.nager.at/Api)
- OpenClaw 자동화 API: `POST /api/automation/news`, `POST /api/automation/melon`; 멜론 조회는 `GET /api/automation/melon?record_date=YYYY-MM-DD`를 사용하며 응답은 `{ "ok": true, "description": "..." }` 형식입니다. 모든 요청에 `Authorization: Bearer <AUTOMATION_API_TOKEN>`이 필요합니다.

## Trouble Shooting & Dev Notes

- [검색 결과 페이지 오류 분석](https://www.notion.so/tomorrowcho/5776f3f177fc4f73b8f1fd93f4dbc00f)
- [Zustand로 날짜 상태관리하기](https://www.notion.so/tomorrowcho/Zustand-2ad6bf64297e476fb7219112a915c9ba)
- [Zustand로 메뉴 상태관리 & React FullCalendar Custom Button 생성하기](https://www.notion.so/tomorrowcho/Zustand-React-FullCalendar-Custom-Button-63cbf318620f434b8224b63645b0eb59)
- [IOS 인풋창 클릭 시 날짜선택기 확대 이슈](https://www.notion.so/tomorrowcho/IOS-c3df81c14f334102b97f71e3d49468f9)
- [window is not defined 오류 해결 과정](https://www.notion.so/tomorrowcho/window-is-not-defined-225266cad69a4a96bb6c49d5737fa0c1)
- [React DatePicker에 커스텀 헤더 추가하여 연도 선택하기 기능 추가하기](https://www.notion.so/tomorrowcho/React-DatePicker-adb7b1a18bad4543889226b826651125)
- [공휴일 데이터 중복 호출 문제를 최적화하며 단일 책임 원칙 지키기](https://www.notion.so/tomorrowcho/17c1c66258d480219d44ff4ec95d026f)

## 향후 확장 계획 (Future Plans)

현재 기능 및 아키텍처 수준을 기반으로 다음과 같은 확장 및 고도화를 계획하고 있습니다.

- **오픈형 아이돌 스케줄러로 확장**: 팬들이 아이돌 활동 일정, 방송·공연·발매·기념일 정보를 함께 확인하고 관리할 수 있는 공개형 스케줄러 경험을 구체화

## 배포

https://yu-calendar.vercel.app/

## 요구사항 명세서

[요구사항 명세서](https://www.notion.so/tomorrowcho/66717788a1564a19b04da9130f988c4f)
