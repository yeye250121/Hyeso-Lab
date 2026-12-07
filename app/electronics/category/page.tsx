import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import { getCategoryTree } from '@/lib/electronicsApi';
import ShopGnb from '@/components/electronics/toss/ShopGnb';
import { buildGnbTabs } from '@/components/electronics/toss/gnbTabs';
import CategoryDrawer from '@/components/electronics/toss/CategoryDrawer';
import { categoryIcon } from '@/components/electronics/categoryIcons';
import { POPULAR_CATEGORY_SLUGS } from '@/components/electronics/popularCategories';
import { pageMeta } from '@/lib/seo';

// 카테고리 목차. 모바일은 서랍(좌측 대분류 사이드바 + 우측 원형 썸네일),
// 데스크톱은 허브와 같은 회색 타일을 그룹별로 7열로 깐다(상품 수 표시, 사이드바·탭 줄 없음).
//
// 정적 세그먼트라 /electronics/[category] 보다 우선한다.
// 'category' 라는 슬러그를 가진 카테고리는 만들지 말 것(영영 가려진다).
export const revalidate = 3600;

export const metadata = pageMeta({
  title: '가전렌탈 전체 카테고리',
  description: '정수기·공기청정기·비데·매트리스 등 가전렌탈 카테고리를 한눈에 보고 원하는 상품군의 월 렌탈료를 비교하세요.',
  path: '/electronics/category',
});

export default async function CategoryIndexPage() {
  const [tabs, tree] = await Promise.all([buildGnbTabs(), getCategoryTree()]);
  const all = tree.flatMap((g) => g.children);

  // "인기" 그룹은 허브 첫 줄과 같은 목록을 쓴다
  const popular = POPULAR_CATEGORY_SLUGS.map((slug) => all.find((c) => c.slug === slug)).filter(
    (c): c is NonNullable<typeof c> => Boolean(c)
  );

  const groups = [
    ...(popular.length > 0
      ? [{ ...tree[0], id: 'popular', slug: 'popular', name: '인기', children: popular }]
      : []),
    ...tree.filter((g) => g.children.length > 0),
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <ShopGnb tabs={tabs} hideTabsOnDesktop />
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pt-6 pb-16">
        <div className="lg:hidden">
          <CategoryDrawer groups={groups} />
        </div>

        <div className="hidden lg:block space-y-12 pt-2" data-testid="category-desktop">
          {groups.map((g) => (
            <section key={g.slug}>
              <h2 className="text-xl font-bold text-[#333d4b] mb-5">{g.name}</h2>
              <ul className="grid grid-cols-7 gap-x-3 gap-y-6">
                {g.children.map((c) => {
                  const Icon = categoryIcon(c.slug);
                  return (
                    <li key={c.slug}>
                      <Link href={`/electronics/${c.slug}`} className="group flex flex-col items-center gap-2">
                        <span className="relative w-full flex items-center justify-center aspect-square rounded-2xl bg-[#f4f5f7] overflow-hidden transition-colors group-hover:bg-[#eceef1]">
                          {c.icon_url ? (
                            <Image src={c.icon_url} alt="" fill sizes="140px" className="object-contain p-3 scale-[0.8] mix-blend-multiply" />
                          ) : (
                            <Icon className="w-8 h-8 text-gray-400" strokeWidth={1.4} />
                          )}
                        </span>
                        <span className="text-center leading-tight">
                          <span className="block text-[13px] font-medium text-[#333d4b] break-keep">{c.name}</span>
                          {c.productCount > 0 && <span className="block mt-1 text-[12px] text-[#8b95a1]">{c.productCount}개</span>}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </main>
      {/* 목차 화면은 사이드바 스크롤 스파이가 끝까지 이어져야 해서 푸터를 두지 않는다 */}
      <div className="hidden lg:block">
        <Footer />
      </div>
    </div>
  );
}
