# 사이드프로젝트 - YU 책 찾기

https://gist.github.com/user-attachments/assets/14294ac0-26ac-4919-ab4c-c991b0b75926

## 주요 기능

- 도서명 검색
- 소설, 경제·경영, 자기계발, 과학, 역사 키워드 필터
- 가격 오름차순·내림차순 정렬과 페이지 이동
- 검색 결과 대기 중 접근성을 고려한 도서 목록 스켈레톤 표시

## 기술 스택

[![StackShare](http://img.shields.io/badge/tech-stack-0690fa.svg?style=flat)](https://stackshare.io/yoonucho/yu-books)
- **Framework**: Next.js 14 App Router, React 18
- **Language**: TypeScript
- **Styles**: CSS Modules
- **Tests**: Jest
- **Package manager**: pnpm 9.5.0 (저장소 기준)
- **Node.js**: 버전 고정 파일과 `engines` 설정 없음
- [상세 기술 스택](https://stackshare.io/yoonucho/yu-books)

## 책 검색하기 API

- [Kakao 도서검색 OpenAPI](https://developers.kakao.com/docs/latest/ko/daum-search/dev-guide#search-book)

## 렌더링과 경로

- 목록 화면은 `/`에서 제공합니다. 검색 결과는 `Suspense` 경계의 서버 컴포넌트에서 불러오며, 대기 중에는 스켈레톤을 표시합니다.
- 기존 `/book-list` 요청은 검색 쿼리를 유지해 `/`로 308 리다이렉트합니다.

## 개발 및 검증

모노레포 루트에서 실행합니다.

```sh
pnpm --filter yu-books dev
pnpm --filter yu-books test
pnpm --filter yu-books lint
pnpm --filter yu-books build
```


## 배포
https://yu-books.vercel.app


## 요구사항 명세서
[요구사항 명세서](https://www.notion.so/tomorrowcho/yu-books-d3020a7061cf4c0e836c5a490a588dc9)
