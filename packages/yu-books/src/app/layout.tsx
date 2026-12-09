import localFont from "next/font/local";
import type { Metadata } from "next";
import "@/styles/styles.css";
import "@/styles/globals.css";

// Spoqa 폰트 설정
const spoqa = localFont({
	src: [
		{
			path: "../../public/assets/fonts/SpoqaHanSansNeo.woff2",
			weight: "400",
			style: "normal",
		},
		{
			path: "../../public/assets/fonts/SpoqaHanSansNeo.woff",
			weight: "400",
			style: "normal",
		},
	],
	variable: "--primary-font", // CSS 변수로 폰트 설정
});

export const metadata: Metadata = {
	title: {
		template: "YU책찾기 | %s",
		default: "YU책찾기 페이지",
	},
	description: "도서명과 관심 분야로 검색하고, 가격순으로 정렬해 원하는 책을 찾아보세요.",
	icons: {
		icon: "/favicon.ico",
	},
	openGraph: {
		title: "YU책찾기",
		description: "도서명과 관심 분야로 검색하고, 가격순으로 정렬해 원하는 책을 찾아보세요.",
		siteName: "YU책찾기",
		images: { url: "https://yu-books.vercel.app/assets/images/yu-open-graph.png" },
		url: "https://yu-books.vercel.app",
		type: "website",
	},
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		<html lang="ko">
			<body className={spoqa.variable}>{children}</body>
		</html>
	);
}
