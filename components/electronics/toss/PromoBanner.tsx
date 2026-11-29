import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

// 가전렌탈 홈 상단 배너 한 장(모요 렌탈 홈 배너 방식).
// - 높이는 고정(모바일 340px, 데스크톱 380px)이고 폭만 늘어난다. 이미지는 object-cover 로 채운다.
// - 모바일은 제품 쪽만 잘라 거의 정사각으로 만든 별도 이미지를 쓴다(가로로 긴 원본을 그대로 쓰면 제품이 콩알만 해진다).
// - 문구는 왼쪽 아래 흰 글자 + 옅은 검정 그라데이션. 누르면 상담 신청.
export default function PromoBanner() {
  return (
    <Link href="/electronics/benefit" data-testid="promo-banner" className="group relative block h-[340px] lg:h-[380px] rounded-3xl overflow-hidden bg-[#f6dadc]">
      <picture>
        <source media="(max-width: 639px)" srcSet="/electronics/hero-banner-2-m.webp" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/electronics/hero-banner-2.webp" alt="정수기와 공기청정기" fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-[50%_0%] sm:object-[70%_50%] lg:object-center" />
      </picture>
      {/* 흰 글자가 읽히도록 아래에서 위로 옅은 검정 그라데이션 */}
      <div aria-hidden className="absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/45 via-black/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 px-6 pb-7 sm:px-10 sm:pb-10 lg:px-12 lg:pb-12">
        <p className="text-[24px] lg:text-[32px] font-bold text-white leading-[1.3] tracking-[-0.01em] whitespace-nowrap [text-shadow:0_1px_8px_rgba(0,0,0,0.18)]">내 지원금 눌러서 받기</p>
        <p className="mt-2 inline-flex items-center gap-0.5 text-[14px] lg:text-[16px] font-medium text-white/90">당일 현금으로 받으세요 <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" /></p>
      </div>
    </Link>
  );
}
