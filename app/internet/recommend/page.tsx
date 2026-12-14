import Navbar from '@/components/shared/Navbar';
import { RecommendScreen } from '@/components/internet/InternetScreens';
import { pageMeta } from '@/lib/seo';

// 맞춤 추천·비교. 주소로 직접 들어오면 이 페이지가 뜨고(데스크톱은 모바일 폭 창),
// 인터넷 탭 안에서 눌러 들어오면 같은 본문이 모달로 뜬다(app/internet/@modal).
export const metadata = pageMeta({
  title: '인터넷 요금제 추천 · 나에게 맞는 인터넷 찾기',
  description: '몇 명이 쓰는지, TV를 보는지만 알려주시면 통신사별로 딱 맞는 인터넷 요금제와 사은품을 골라드려요.',
  path: '/internet/recommend',
});

export default function InternetRecommendPage({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  return (
    <div className="min-h-screen flex flex-col bg-white lg:bg-[#f2f4f6]">
      <Navbar />
      <main className="flex-1 w-full lg:flex lg:items-start lg:justify-center lg:py-6">
        <div className="lg:w-[430px] lg:h-[min(880px,calc(100vh-7rem))] lg:rounded-[28px] lg:bg-white lg:shadow-[0_12px_40px_rgba(51,61,75,0.12)] lg:overflow-hidden lg:[transform:translateZ(0)]">
          <div className="lg:h-full lg:overflow-y-auto" data-scroll-root>
            <RecommendScreen searchParams={searchParams} />
          </div>
        </div>
      </main>
    </div>
  );
}
