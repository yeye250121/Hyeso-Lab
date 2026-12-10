import Link from 'next/link';
import { ChevronRight, Headset, Search, Wifi } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import RecommendShelf from '@/components/internet/RecommendShelf';
import { buildPicks } from '@/lib/internetPicks';
import CircleShortcuts from '@/components/electronics/toss/CircleShortcuts';
import CarrierGrid from '@/components/internet/CarrierGrid';
import InternetNotes from '@/components/internet/InternetNotes';
import { getCarriers, getInternetProducts } from '@/lib/internetApi';
import JsonLd from '@/components/shared/JsonLd';
import { breadcrumbLd, manwon, pageMeta } from '@/lib/seo';

export const revalidate = 3600;

export async function generateMetadata() {
  const [carriers, products] = await Promise.all([getCarriers(), getInternetProducts()]);
  const consumerIds = new Set(carriers.filter((c) => !c.business_only).map((c) => c.id));
  const maxGift = Math.max(0, ...products.filter((p) => consumerIds.has(p.carrier_id)).map((p) => p.customer_gift ?? 0));
  return pageMeta({
    title: '인터넷 가입 사은품 비교 · KT·SK·LG U+ 요금제',
    description: `KT·SK·LG U+ 인터넷·TV 요금제와 가입 사은품을 통신사별로 비교하세요.${maxGift > 0 ? ` 현금 사은품 최대 ${manwon(maxGift)},` : ''} 설치 당일 지급, 다른 곳이 더 주면 차액의 120% 보상.`,
    path: '/internet',
  });
}

const SHORTCUTS = [
  { label: '상담 신청', href: '/apply?service=internet', icon: Headset },
  { label: '요금제 추천', href: '/internet/recommend', icon: Wifi },
];

export default async function InternetHubPage() {
  const [carriers, products] = await Promise.all([getCarriers(), getInternetProducts()]);

  const consumerCarriers = carriers.filter((c) => !c.business_only);
  const picks = buildPicks(consumerCarriers, products);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />

      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pb-24">
        <h1 className="sr-only">인터넷 가입 사은품 비교</h1>
        <JsonLd data={breadcrumbLd([{ name: '인터넷 가입', path: '/internet' }])} />
        <div className="pt-8 lg:pt-12">
          <RecommendShelf picks={picks} />
        </div>

        <section className="pt-8">
          <CircleShortcuts items={SHORTCUTS} align="left" />
        </section>

        <section id="carriers" className="pt-12 scroll-mt-20">
          <h2 className="mb-4 text-xl font-bold text-[#333d4b]">통신사부터 고르기</h2>
          <CarrierGrid carriers={carriers} />
        </section>

        <section className="pt-12">
          <h2 className="text-xl font-bold text-[#333d4b]">조건을 직접 고르고 싶다면</h2>
          <Link
            href="/internet/recommend"
            data-testid="recommend-entry"
            className="mt-4 flex items-center gap-4 rounded-2xl bg-[#f4f5f7] px-5 py-5 transition-colors hover:bg-[#eceef1]"
          >
            <span className="flex items-center justify-center w-12 h-12 rounded-xl bg-[#e8f3ff] shrink-0">
              <Search className="w-6 h-6 text-[#3182f6]" strokeWidth={2.2} />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[16px] font-bold text-[#333d4b]">나에게 맞는 상품 찾기</span>
              <span className="mt-0.5 block text-[13px] text-gray-500">빠르게 추천받는 맞춤 요금제</span>
            </span>
            <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
          </Link>
        </section>

        <section className="pt-14">
          <InternetNotes compact />
        </section>
      </main>

      <Footer />
    </div>
  );
}
