import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";
import SiteFrame from '@/components/shared/SiteFrame';
import SiteAnalytics from '@/components/shared/SiteAnalytics';
import PageViewTracker from '@/components/shared/PageViewTracker';
import NativeShell from '@/components/shared/NativeShell';
import { Suspense } from 'react';
import { SITE_URL } from '@/lib/site';

const notoSansKR = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
});

export const metadata: Metadata = {
  // 상대 경로(canonical·og:image)를 대표 주소 기준 절대 주소로 바꿔 준다
  metadataBase: new URL(SITE_URL),
  // 검색·디스커버에서 큰 이미지 미리보기를 허용한다(없으면 작은 썸네일만 쓴다)
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 } },
  title: { default: "혜택연구소 | 인터넷 가입 사은품 · 가전렌탈 지원금", template: "%s | 혜택연구소" },
  description: "인터넷 가입 사은품과 가전렌탈 지원금을 비교하세요. 다른 곳이 더 주면 차액의 120% 보상, 설치 당일 현금 지급.",
  applicationName: "혜택연구소",
  openGraph: { siteName: "혜택연구소", locale: "ko_KR", type: "website", images: [{ url: "/og-home.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
  icons: {
    icon: "https://urxbdqmrsfzmztkacfiv.supabase.co/storage/v1/object/public/HYESO-LAB/logos/hyeso-mark.png",
    apple: "https://urxbdqmrsfzmztkacfiv.supabase.co/storage/v1/object/public/HYESO-LAB/logos/hyeso-mark-apple.png",
  },
  // 네이버 서치어드바이저 소유확인 태그. 지우면 소유확인이 풀린다.
  // 구글 서치콘솔은 env GOOGLE_SITE_VERIFICATION 에 발급받은 값을 넣으면 태그가 붙는다.
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || undefined,
    other: { "naver-site-verification": "f12c1339bd239045c8dc6aec567b9b32fa8a3f57" },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // overflow-x-hidden 은 조상 요소를 스크롤 컨테이너로 만들어 하위 sticky 를
  // 전부 죽인다. clip 은 같은 클리핑을 하되 스크롤 컨테이너를 만들지 않는다.
  return (
    <html lang="ko" className="overflow-x-clip">
      <body className={`${notoSansKR.variable} font-sans antialiased bg-gray-50 overflow-x-clip w-full`}>
        <SiteFrame>{children}</SiteFrame>
        <SiteAnalytics />
        <Suspense fallback={null}>
          <PageViewTracker />
        </Suspense>
        <NativeShell />
      </body>
    </html>
  );
}
