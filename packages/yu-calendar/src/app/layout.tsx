import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "../styles/globals.css";
import "../styles/custom.css";

interface FontDetails {
	style: {
		fontFamily: string;
		fontStyle: string;
	};
	className: string;
	variable: string;
}

const notoSansKR: FontDetails = Noto_Sans_KR({
	subsets: ["latin"], // 사용하고 싶은 폰트 서브셋을 배열 형태로 지정
	weight: ["400", "500", "700"], // 사용하고 싶은 폰트 두께를 배열 형태로 지정
	display: "swap", // 폰트 표시 옵션
	variable: "--primary-font", // CSS 변수 이름
}) as FontDetails;

export const metadata: Metadata = {
	title: {
		template: "YU캘린더 | %s",
		default: "YU캘린더 검색 페이지",
	},
	description: "개인 일정과 공휴일을 관리하고, 뉴스 브리핑과 멜론 TOP10을 한 화면에서 확인하는 캘린더 서비스입니다.",
	icons: {
		icon: "/favicon.ico",
	},
	openGraph: {
		title: "YU캘린더",
		description: "개인 일정과 공휴일을 관리하고, 뉴스 브리핑과 멜론 TOP10을 한 화면에서 확인하는 캘린더 서비스입니다.",
		siteName: "YU캘린더",
		images: { url: "https://yu-calendar.vercel.app/assets/images/yu-open-graph.png" },
		url: "https://yu-calendar.vercel.app",
		type: "website",
	},
};

interface RootLayoutProps {
	children: React.ReactNode;
}

const RootLayout = ({ children }: RootLayoutProps): JSX.Element => {
	return (
		<html lang="ko">
			<body className={notoSansKR.className}>{children}</body>
		</html>
	);
};

export default RootLayout;
