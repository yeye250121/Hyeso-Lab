import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import FaqSection from '@/components/shared/FaqSection';
import { RENTAL_FAQ } from '@/lib/content/rentalFaq';
import { getAllProducts, getCategoryTree } from '@/lib/electronicsApi';
import ShopGnb from '@/components/electronics/toss/ShopGnb';
import { buildGnbTabs } from '@/components/electronics/toss/gnbTabs';
import PromoBanner from '@/components/electronics/toss/PromoBanner';
import Best4, { type Best4Tab } from '@/components/electronics/toss/Best4';
import { POPULAR_CATEGORY_SLUGS } from '@/components/electronics/popularCategories';
import CategoryTiles from '@/components/electronics/toss/CategoryTiles';

// 카탈로그는 실시간성이 필요 없다. 관리자 수정 시 revalidateTag 로 즉시 갱신한다.
export const revalidate = 3600;

export const metadata = {
  title: '가전 렌탈 | 혜택 연구소',
  description: '정수기·공기청정기·비데까지, 약정과 관리방법에 따라 실제로 월 얼마인지 비교해 보세요.',
};

export default async function ElectronicsHubPage() {
  const [tabs, tree, products] = await Promise.all([
    buildGnbTabs(),
    getCategoryTree(),
    getAllProducts(),
  ]);

  const categories = tree.flatMap((g) => g.children).filter((c) => c.productCount > 0);

  // BEST4 탭: 인기 카테고리 중 상품이 있는 것만. 칩은 스펙·상품명으로 판별한다.
  const CHIPS: Record<string, { key: string; label: string; test: (p: (typeof products)[number]) => boolean }[]> = {
    'water-purifier': [
      { key: 'hot', label: '냉/온수', test: (p) => /온/.test(p.specs.purifyFunction ?? '') },
      { key: 'ice', label: '얼음', test: (p) => /얼음/.test(p.specs.purifyFunction ?? '') },
      { key: 'direct', label: '직수', test: (p) => p.specs.waterType === '직수형' },
      { key: 'stand', label: '스탠드', test: (p) => p.specs.productType === '스탠드형' },
    ],
    'air-conditioner': [
      { key: 'wall', label: '벽걸이', test: (p) => /벽걸이/.test(p.display_name) },
      { key: 'stand', label: '스탠드', test: (p) => /스탠드/.test(p.display_name) },
    ],
    'air-purifier': [
      { key: 'small', label: '20평 이하', test: (p) => ['10평 이하', '10~20평'].includes(p.specs.coverageBucket ?? '') },
      { key: 'mid', label: '20~30평', test: (p) => p.specs.coverageBucket === '20~30평' },
      { key: 'large', label: '30평 이상', test: (p) => p.specs.coverageBucket === '30평 이상' },
    ],
  };
  const best4Tabs: Best4Tab[] = POPULAR_CATEGORY_SLUGS.flatMap((slug) => {
    const cat = categories.find((c) => c.slug === slug);
    if (!cat) return [];
    const pool = products.filter((p) => p.category_slug === slug && p.image_urls?.[0]);
    const chipDefs = (CHIPS[slug] ?? []).filter((c) => pool.some(c.test));
    return [
      {
        slug,
        name: cat.name,
        chips: chipDefs.length >= 2 ? chipDefs.map(({ key, label }) => ({ key, label })) : [],
        products: pool.map((p) => ({
          slug: p.slug,
          category_slug: p.category_slug,
          brand: p.brand,
          display_name: p.display_name,
          image: p.image_urls[0],
          minFee: p.minFee,
          listPrice: p.listPrice,
          tags: chipDefs.filter((c) => c.test(p)).map((c) => c.key),
        })),
      },
    ];
  });

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <ShopGnb tabs={tabs} hideTabsOnDesktop />

      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pb-24">
        <section className="pt-4">
          <PromoBanner />
        </section>

        {/* 배너 바로 아래 카테고리 타일(바로가기 4개는 없앴다) */}
        <section className="pt-8">
          <CategoryTiles categories={categories} />
        </section>

        {best4Tabs.length > 0 && (
          <div className="pt-12">
            <Best4 tabs={best4Tabs} />
          </div>
        )}

        <FaqSection items={RENTAL_FAQ} className="pt-16" />
      </main>

      <Footer />
    </div>
  );
}
