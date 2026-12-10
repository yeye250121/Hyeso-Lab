import { effectiveFee, type Carrier, type InternetProduct } from './internetApi';

// 인터넷 메인의 "상황별 추천" 카드. 상황마다 통신사 전체에서 이긴 상품 하나를 고른다.
// 맞춤 추천(/internet/recommend)과 같은 속도 구간·같은 체감가 기준을 쓴다.

export type SpeedTier = '1-2' | '3-4' | 'heavy';
export const TIER_SPEEDS: Record<SpeedTier, string[]> = {
  '1-2': ['100M', '160M', '200M'],
  '3-4': ['500M'],
  heavy: ['1G'],
};

export type InternetPick = {
  key: string;
  eyebrow: string;
  sub: string;
  carrier: Carrier;
  product: InternetProduct;
  /** 이 조건으로 비교한 통신사 수 */
  compared: number;
  reason: string;
  compareHref: string;
};

const price = (p: InternetProduct) => effectiveFee(p) ?? p.monthly_fee;

const SCENARIOS: { key: string; eyebrow: string; sub: string; tier: SpeedTier; tv: boolean }[] = [
  { key: 'popular', eyebrow: '가장 많이 찾는 조합', sub: '3~4명이 쓰는 집에 넉넉해요', tier: '3-4', tv: true },
  { key: 'solo', eyebrow: '혼자·둘이 쓰는 집', sub: '웹서핑, 영상 시청 위주', tier: '1-2', tv: false },
  { key: 'net-only', eyebrow: 'TV는 안 보는 집', sub: '게임, 여러 기기 동시 사용', tier: '3-4', tv: false },
  { key: 'heavy', eyebrow: '재택근무·고화질 스트리밍', sub: '대용량 작업도 끊김 없이', tier: 'heavy', tv: true },
];

/** carriers·products 는 개인 고객용(사업자 전용 제외)만 넘긴다 */
export function buildPicks(carriers: Carrier[], products: InternetProduct[]): InternetPick[] {
  const byId = new Map(carriers.map((c) => [c.id, c]));
  const picks: InternetPick[] = [];

  for (const s of SCENARIOS) {
    const pool = products.filter(
      (p) => byId.has(p.carrier_id) && TIER_SPEEDS[s.tier].includes(p.speed) && p.addon_type === (s.tv ? 'tv' : 'none')
    );
    if (pool.length === 0) continue;
    const best = pool.reduce((m, p) => (price(p) - price(m) || p.monthly_fee - m.monthly_fee) < 0 ? p : m);
    const compared = new Set(pool.map((p) => p.carrier_id)).size;
    picks.push({
      key: s.key,
      eyebrow: s.eyebrow,
      sub: s.sub,
      carrier: byId.get(best.carrier_id)!,
      product: best,
      compared,
      reason: compared > 1 ? `통신사 ${compared}곳 중 가장 저렴해요` : '이 조건의 유일한 상품이에요',
      compareHref: `/internet/recommend?tier=${s.tier}&tv=${s.tv ? 'yes' : 'no'}`,
    });
  }

  // 사은품이 가장 큰 조합(인터넷 단독·TV 결합 전체에서)
  const gifted = products.filter((p) => byId.has(p.carrier_id) && (p.addon_type === 'none' || p.addon_type === 'tv') && p.customer_gift != null);
  if (gifted.length) {
    const top = gifted.reduce((m, p) => ((p.customer_gift ?? 0) - (m.customer_gift ?? 0) || m.monthly_fee - p.monthly_fee) > 0 ? p : m);
    const tier = (Object.keys(TIER_SPEEDS) as SpeedTier[]).find((t) => TIER_SPEEDS[t].includes(top.speed));
    if (!picks.some((p) => p.product.id === top.id))
      picks.push({
        key: 'gift',
        eyebrow: '사은품을 가장 많이 받는 조합',
        sub: '현금 사은품 기준이에요',
        carrier: byId.get(top.carrier_id)!,
        product: top,
        compared: new Set(gifted.map((p) => p.carrier_id)).size,
        reason: '전체 상품 중 사은품 최대',
        compareHref: tier ? `/internet/recommend?tier=${tier}&tv=${top.addon_type === 'tv' ? 'yes' : 'no'}&sort=gift` : '/internet/recommend',
      });
  }
  return picks;
}
