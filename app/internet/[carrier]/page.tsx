import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronLeft } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import CarrierConfigurator from '@/components/internet/CarrierConfigurator';
import InternetNotes from '@/components/internet/InternetNotes';
import { getCarriers, getInternetProducts } from '@/lib/internetApi';
import JsonLd from '@/components/shared/JsonLd';
import { breadcrumbLd, manwon, pageMeta } from '@/lib/seo';

export const revalidate = 3600;

type Props = {
  params: { carrier: string };
  searchParams?: Record<string, string | string[] | undefined>;
};

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ params }: Props) {
  const [carriers, products] = await Promise.all([getCarriers(), getInternetProducts()]);
  const c = carriers.find((x) => x.id === params.carrier);
  if (!c) return {};
  const mine = products.filter((p) => p.carrier_id === c.id);
  const minFee = mine.length ? Math.min(...mine.map((p) => p.monthly_fee)) : 0;
  const maxGift = Math.max(0, ...mine.map((p) => p.customer_gift ?? 0));
  // 속도·부가상품 선택(?addon= 등)은 같은 페이지이므로 대표 주소는 쿼리 없는 경로 하나다
  return pageMeta({
    title: `${c.name} 인터넷 가입 사은품 · 요금제 비교`,
    description: `${c.name} 인터넷·TV 요금제${minFee > 0 ? ` 월 ${minFee.toLocaleString()}원부터` : ''}${maxGift > 0 ? `, 현금 사은품 최대 ${manwon(maxGift)}` : ''}. 속도와 TV 조건을 고르면 월 요금과 사은품이 바로 보여요. 설치 당일 지급, 차액 120% 보상.`,
    path: `/internet/${encodeURIComponent(c.id)}`,
  });
}

export default async function CarrierPage({ params, searchParams }: Props) {
  const [carriers, products] = await Promise.all([getCarriers(), getInternetProducts()]);
  const carrier = carriers.find((c) => c.id === params.carrier);
  if (!carrier) notFound();

  const mine = products.filter((p) => p.carrier_id === carrier.id);

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pb-16">
        <h1 className="sr-only">{carrier.name} 인터넷 가입 사은품 · 요금제</h1>
        <JsonLd
          data={breadcrumbLd([
            { name: '인터넷 가입', path: '/internet' },
            { name: `${carrier.name} 인터넷`, path: `/internet/${encodeURIComponent(carrier.id)}` },
          ])}
        />
        <div className="pt-4">
          <Link href="/internet" className="inline-flex items-center gap-0.5 text-sm text-gray-500 hover:text-[#333d4b]">
            <ChevronLeft className="w-4 h-4" /> 인터넷 홈
          </Link>
        </div>

        <div className="pt-6">
          <CarrierConfigurator
            key={carrier.id}
            carrier={carrier}
            carriers={carriers}
            products={mine}
            initial={{ addon: first(searchParams?.addon), speed: first(searchParams?.speed), name: first(searchParams?.name) }}
          />
        </div>

        <div className="pt-16 lg:max-w-[calc(100%-380px)]">
          <InternetNotes />
        </div>
      </main>
      <Footer />
    </div>
  );
}
