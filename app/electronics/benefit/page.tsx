import RentalBenefit, { type InterestOption } from '@/components/electronics/RentalBenefit';
import { getCategoryTree } from '@/lib/electronicsApi';
import { getHomeCatalog } from '@/lib/content/catalog';
import { POPULAR_CATEGORY_SLUGS } from '@/components/electronics/popularCategories';
import { pageMeta } from '@/lib/seo';

// 가전렌탈 광고배너가 여는 지원금 상담 페이지. 히어로 → 왜 더 주는지 → 120% 보상 → 상담 폼 → 지급 사례.
export const revalidate = 3600;

export const metadata = pageMeta({
  title: '가전렌탈 사은품 · 현금 지원금 상담',
  description: '같은 제품, 같은 월 렌탈료. 사은품은 더 많이. 필요한 가전만 고르면 받을 수 있는 현금 지원금을 알려드려요. 다른 곳이 더 주면 차액의 120% 보상.',
  path: '/electronics/benefit',
});

export default async function RentalBenefitPage() {
  const [tree, catalog] = await Promise.all([getCategoryTree(), getHomeCatalog()]);
  const rank = (slug: string) => {
    const i = (POPULAR_CATEGORY_SLUGS as readonly string[]).indexOf(slug);
    return i === -1 ? POPULAR_CATEGORY_SLUGS.length : i;
  };
  // 폼의 관심 가전: 허브 타일과 같은 순서(인기 → 상품 수)로 앞의 다섯 개
  const options: InterestOption[] = tree
    .flatMap((g) => g.children)
    // 프레임은 매트리스와 같이 상담하므로 선택지에서는 뺀다
    .filter((c) => c.productCount > 0 && c.name !== '프레임')
    .sort((a, b) => rank(a.slug) - rank(b.slug) || b.productCount - a.productCount)
    .slice(0, 5)
    .map((c) => ({ slug: c.slug, name: c.name, icon: c.icon_url ?? null }));

  return <RentalBenefit options={options} cases={catalog.cases} />;
}
