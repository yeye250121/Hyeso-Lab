'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { addonLabel, CONTRACT_MONTHS, effectiveFee, giftLabel, type Carrier, type InternetProduct } from '@/lib/internetApi';
import CarrierLogo from './CarrierLogo';

// 맞춤 추천 위자드. 신청서(ApplyForm)와 같은 생김새: 진행 점, 큰 제목, 선택지 버튼.
// 선택지를 누르면 바로 다음 질문으로 넘어가고(다음 버튼 없음), 마지막 답을 고르면 결과가 뜬다.

type Household = '1-2' | '3-4' | 'heavy';
type TvAnswer = 'no' | 'yes' | 'unsure';
type CarrierPref = 'any' | string;
type Sort = 'price' | 'gift';

const HOUSEHOLD: { key: Household; label: string; sub: string; chip: string; speeds: string[] }[] = [
  // speeds 는 메인 추천 카드(lib/internetPicks.ts TIER_SPEEDS)와 같은 구간이다
  { key: '1-2', label: '1~2명', sub: '웹서핑, 영상 시청 위주', chip: '100M급', speeds: ['100M', '160M', '200M'] },
  { key: '3-4', label: '3~4명', sub: '게임, 여러 기기 동시 사용', chip: '500M', speeds: ['500M'] },
  { key: 'heavy', label: '5명 이상 · 재택근무', sub: '고화질 스트리밍, 대용량 작업', chip: '1G', speeds: ['1G'] },
];

const TV: { key: TvAnswer; label: string; sub: string }[] = [
  { key: 'no', label: '안 봐요', sub: '인터넷만 쓸게요' },
  { key: 'yes', label: '봐요', sub: '인터넷 + TV로 할게요' },
  { key: 'unsure', label: '잘 모르겠어요', sub: '둘 다 보여주세요' },
];

const STEPS = ['인원', 'TV', '통신사'];

export default function RecommendWizard({
  carriers,
  products,
  initial,
}: {
  carriers: Carrier[];
  products: InternetProduct[];
  /** 메인의 추천 카드에서 넘어온 조건(?tier=3-4&tv=yes). 둘 다 유효하면 질문을 건너뛰고 결과부터 보여준다 */
  initial?: { tier?: string; tv?: string; sort?: string };
}) {
  const preTier = HOUSEHOLD.find((h) => h.key === initial?.tier)?.key ?? null;
  const preTv = TV.find((t) => t.key === initial?.tv)?.key ?? null;
  const preset = !!(preTier && preTv);
  const [step, setStep] = useState(preset ? STEPS.length : 0);
  const [household, setHousehold] = useState<Household | null>(preset ? preTier : null);
  const [tv, setTv] = useState<TvAnswer | null>(preset ? preTv : null);
  const [pref, setPref] = useState<CarrierPref | null>(preset ? 'any' : null);
  const done = step === STEPS.length;

  // 결과 화면에서 바로 바꾸는 보기 설정
  const [withGift, setWithGift] = useState(true); // 대표 가격에 사은품을 반영할지(체감가)
  const [sort, setSort] = useState<Sort>(preset && initial?.sort === 'gift' ? 'gift' : 'price');
  const [open, setOpen] = useState<string | null>(null);

  const results = useMemo(() => {
    if (!household || !tv) return [];
    const speeds = HOUSEHOLD.find((h) => h.key === household)!.speeds;
    // 대표 가격: 사은품 반영이면 체감가, 아니면 월 요금. 사은품 미정 상품은 월 요금으로 본다.
    const price = (p: InternetProduct) => (withGift ? effectiveFee(p) ?? p.monthly_fee : p.monthly_fee);
    const better = (a: InternetProduct, b: InternetProduct) =>
      sort === 'gift'
        ? (b.customer_gift ?? 0) - (a.customer_gift ?? 0) || a.monthly_fee - b.monthly_fee
        : price(a) - price(b) || a.monthly_fee - b.monthly_fee;
    const rows = carriers.flatMap((c) => {
      const pool = products.filter(
        (p) =>
          p.carrier_id === c.id &&
          speeds.includes(p.speed) &&
          (tv === 'unsure' ? p.addon_type === 'none' || p.addon_type === 'tv' : p.addon_type === (tv === 'yes' ? 'tv' : 'none'))
      );
      if (pool.length === 0) return [];
      const best = pool.reduce((m, p) => (better(p, m) < 0 ? p : m));
      return [{ carrier: c, product: best, price: price(best) }];
    });
    rows.sort((a, b) => better(a.product, b.product));
    // 선호 통신사가 있으면 그 통신사를 맨 위로
    if (pref && pref !== 'any') {
      const i = rows.findIndex((r) => r.carrier.id === pref);
      if (i > 0) rows.unshift(...rows.splice(i, 1));
    }
    return rows;
  }, [household, tv, pref, carriers, products, withGift, sort]);

  const go = (next: number) => {
    setStep(next);
    requestAnimationFrame(() => window.scrollTo({ top: 0 }));
  };
  const reset = () => {
    setHousehold(null);
    setTv(null);
    setPref(null);
    go(0);
  };

  const href = (carrierId: string, p: InternetProduct) =>
    `/internet/${carrierId}?addon=${p.addon_type}&speed=${p.speed}${p.addon_name ? `&name=${encodeURIComponent(p.addon_name)}` : ''}`;

  /* ── 결과: 통신사별 비교 목록. 조건·정렬은 여기서 바로 바꾼다 ── */
  if (done) {
    return (
      <div className="max-w-[560px] mx-auto px-5 pt-8 pb-32" data-testid="rec-result-screen">
        <button type="button" onClick={() => go(STEPS.length - 1)} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-[#333d4b] mb-4">
          <ChevronLeft className="w-4 h-4" /> 이전
        </button>
        <h1 className="text-[24px] font-semibold text-[#333d4b] leading-snug">
          {results.length > 0 ? <>통신사 {results.length}곳을<br />같은 조건으로 비교했어요</> : '딱 맞는 상품이 아직 없어요'}
        </h1>

        {/* 조건 */}
        <div className="mt-6 space-y-2" data-testid="rec-controls">
          <Segment
            label="속도"
            value={household!}
            onChange={(v) => setHousehold(v as Household)}
            options={HOUSEHOLD.map((h) => ({ value: h.key, label: h.chip }))}
            testId="rec-seg-speed"
          />
          <Segment
            label="구성"
            value={tv!}
            onChange={(v) => setTv(v as TvAnswer)}
            options={[
              { value: 'no', label: '인터넷만' },
              { value: 'yes', label: '인터넷+TV' },
              { value: 'unsure', label: '둘 다' },
            ]}
            testId="rec-seg-tv"
          />
        </div>

        {/* 정렬 · 체감가 */}
        <div className="mt-6 flex items-center justify-between border-b border-[#e5e8eb] pb-3">
          <div className="flex items-center gap-4 text-[14px]">
            {([['price', '낮은 가격순'], ['gift', '사은품 많은순']] as const).map(([k, l]) => (
              <button
                key={k}
                type="button"
                onClick={() => setSort(k)}
                aria-pressed={sort === k}
                data-testid={`rec-sort-${k}`}
                className={sort === k ? 'font-bold text-[#333d4b]' : 'font-medium text-gray-400 hover:text-[#333d4b]'}
              >
                {l}
              </button>
            ))}
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={withGift}
            onClick={() => setWithGift((v) => !v)}
            data-testid="rec-gift-toggle"
            className="flex items-center gap-2 text-[13px] font-medium text-[#4e5968]"
          >
            사은품 반영
            <span className={`relative w-9 h-5 rounded-full transition-colors ${withGift ? 'bg-[var(--action-primary)]' : 'bg-[#d1d6db]'}`}>
              <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${withGift ? 'translate-x-4' : ''}`} />
            </span>
          </button>
        </div>

        {results.length === 0 && <p className="mt-6 text-[14px] text-gray-500">조건을 바꾸거나 상담으로 알아보세요.</p>}

        <ul data-testid="rec-list">
          {results.map(({ carrier, product, price }, i) => {
            const first = i === 0;
            const eff = effectiveFee(product);
            const showsEff = withGift && eff != null;
            const total = product.monthly_fee * CONTRACT_MONTHS;
            const isOpen = open === product.id;
            return (
              <li key={product.id} className="border-b border-[#e5e8eb] py-5">
                <Link href={href(carrier.id, product)} data-testid={first ? 'rec-top' : 'rec-result'} className="block">
                  <span className="flex items-center gap-2.5">
                    <span className="text-[13px] font-bold tabular-nums text-gray-400 w-4">{i + 1}</span>
                    <span className="flex items-center h-6">
                      <CarrierLogo src={carrier.logo_url} name={carrier.name} className="max-h-5 max-w-[64px]" />
                    </span>
                    <span className="text-[14px] font-semibold text-[#333d4b]">{carrier.name}</span>
                    {first && (
                      <span className="ml-auto text-[12px] font-bold text-[var(--action-primary)]">
                        {pref && pref !== 'any' && carrier.id === pref ? '고른 통신사' : sort === 'gift' ? '사은품 최대' : '가장 저렴해요'}
                      </span>
                    )}
                  </span>
                  <span className="mt-3 flex items-end justify-between gap-3 pl-[26px]">
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-[#333d4b] truncate">
                        {product.speed} · {addonLabel(product)}
                      </span>
                      <span className="mt-0.5 block text-[12px] text-gray-400">3년 약정 · {showsEff ? '사은품 반영 체감가' : '월 요금'}</span>
                    </span>
                    <span className={`shrink-0 font-bold tabular-nums leading-none text-[#191f28] ${first ? 'text-[26px]' : 'text-[20px]'}`}>
                      월 {price.toLocaleString()}원
                    </span>
                  </span>
                  <span className="mt-2.5 flex items-center justify-between pl-[26px] text-[13px]" data-testid={first ? 'rec-top-gift' : 'rec-gift'}>
                    <span className="text-gray-500 tabular-nums">{showsEff ? `실제 월 요금 ${product.monthly_fee.toLocaleString()}원` : '부가세 포함'}</span>
                    <span className="font-semibold text-[var(--action-primary)]">사은품 {giftLabel(product)}</span>
                  </span>
                </Link>

                {isOpen && (
                  <dl className="mt-4 ml-[26px] rounded-xl bg-[#f7f8fa] px-4 py-3.5 space-y-2 text-[13px]" data-testid="rec-detail">
                    <Row k="월 요금" v={`${product.monthly_fee.toLocaleString()}원`} />
                    <Row k="현금 사은품" v={giftLabel(product)} accent />
                    {product.voucher != null && product.voucher > 0 && <Row k="통신사 상품권" v={`${(product.voucher / 10000).toLocaleString()}만원`} />}
                    <div className="border-t border-[#e5e8eb] pt-2 space-y-2">
                      <Row k="36개월 요금 합계" v={`${total.toLocaleString()}원`} />
                      {product.customer_gift != null && (
                        <>
                          <Row k="사은품 빼면" v={`${Math.max(0, total - product.customer_gift).toLocaleString()}원`} />
                          <Row k="월로 나누면 (체감가)" v={`월 ${eff!.toLocaleString()}원`} strong />
                        </>
                      )}
                    </div>
                  </dl>
                )}

                <div className="mt-4 flex items-center gap-2 pl-[26px]">
                  <button
                    type="button"
                    onClick={() => setOpen(isOpen ? null : product.id)}
                    aria-expanded={isOpen}
                    data-testid="rec-detail-toggle"
                    className="inline-flex items-center gap-0.5 h-10 px-3 -ml-3 text-[13px] font-medium text-gray-500 hover:text-[#333d4b]"
                  >
                    요금 상세 <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  <Link
                    href={`/internet/application?product=${product.id}`}
                    data-testid={first ? 'rec-apply' : 'rec-apply-other'}
                    className={`ml-auto inline-flex items-center justify-center h-10 px-5 rounded-lg text-[14px] font-bold transition-colors ${
                      first
                        ? 'bg-[var(--action-primary)] text-white hover:bg-[var(--action-primary-hover)]'
                        : 'bg-[#f2f4f6] text-[#333d4b] hover:bg-[#eceef1]'
                    }`}
                  >
                    신청하기
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>

        {results.length > 0 && (
          <p className="mt-4 text-[12px] leading-relaxed text-gray-400">
            체감가는 현금 사은품을 36개월로 나눠 월 요금에서 뺀 비교용 금액이에요. 실제 청구는 월 요금 그대로예요.
          </p>
        )}
        <button type="button" onClick={reset} className="mt-6 inline-flex items-center gap-1 text-[13px] font-medium text-gray-500 hover:text-[#333d4b]">
          <RotateCcw className="w-3.5 h-3.5" /> 처음부터 다시 고르기
        </button>

        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-5 pt-3 pb-[max(env(safe-area-inset-bottom),12px)]">
          <div className="max-w-[560px] mx-auto flex items-center gap-3">
            <p className="flex-1 text-[13px] text-gray-500 leading-snug">고르기 어려우면<br />상담으로 정해도 돼요</p>
            <Link
              href="/apply?service=internet"
              data-testid="rec-consult"
              className="shrink-0 inline-flex items-center justify-center h-12 px-6 rounded-xl bg-[#333d4b] text-white text-[15px] font-semibold hover:bg-[#191f28] transition-colors"
            >
              상담 후 결정하기
            </Link>
          </div>
        </div>
      </div>
    );
  }

  /* ── 질문 ── */
  return (
    <div className="max-w-[560px] mx-auto px-6 pb-16" data-testid="rec-wizard">
      <div className="flex items-center gap-2 pt-8 pb-6">
        {STEPS.map((label, i) => (
          <span
            key={label}
            className={`flex items-center justify-center rounded-full text-xs font-semibold transition-all ${
              i === step
                ? 'w-6 h-6 bg-[var(--action-primary)] text-white'
                : i < step
                  ? 'w-2.5 h-2.5 bg-[var(--action-primary)]'
                  : 'w-2.5 h-2.5 bg-gray-200'
            }`}
          >
            {i === step ? i + 1 : ''}
          </span>
        ))}
      </div>

      {step > 0 ? (
        <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-[#333d4b] mb-4">
          <ChevronLeft className="w-4 h-4" /> 이전
        </button>
      ) : (
        <Link href="/internet" className="inline-flex items-center gap-1 text-sm text-gray-400 hover:text-[#333d4b] mb-4">
          <ChevronLeft className="w-4 h-4" /> 인터넷 홈
        </Link>
      )}

      {step === 0 && (
        <>
          <h1 className="text-[26px] font-semibold text-[#333d4b] leading-snug mb-8">
            집에서 몇 명이<br />인터넷을 쓰세요?
          </h1>
          <div className="space-y-2.5">
            {HOUSEHOLD.map((h) => (
              <Option key={h.key} active={household === h.key} label={h.label} sub={h.sub} testId={`rec-household-${h.key}`} onClick={() => { setHousehold(h.key); go(1); }} />
            ))}
          </div>
        </>
      )}

      {step === 1 && (
        <>
          <h1 className="text-[26px] font-semibold text-[#333d4b] leading-snug mb-8">TV도 함께 보세요?</h1>
          <div className="space-y-2.5">
            {TV.map((t) => (
              <Option key={t.key} active={tv === t.key} label={t.label} sub={t.sub} testId={`rec-tv-${t.key}`} onClick={() => { setTv(t.key); go(2); }} />
            ))}
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <h1 className="text-[26px] font-semibold text-[#333d4b] leading-snug mb-8">
            원하는 통신사가<br />있으세요?
          </h1>
          <div className="space-y-2.5">
            <Option active={pref === 'any'} label="상관없어요" sub="가장 저렴한 곳부터 보여주세요" testId="rec-pref-any" onClick={() => { setPref('any'); go(3); }} />
            <ul className="grid grid-cols-3 gap-2 pt-2">
              {carriers.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    data-testid={`rec-pref-${c.id}`}
                    onClick={() => { setPref(c.id); go(3); }}
                    className={`w-full flex flex-col items-center gap-1.5 rounded-xl px-2 pt-4 pb-3 transition-colors ${
                      pref === c.id ? 'bg-[#fff1f5] ring-2 ring-[#ff9ebb]' : 'bg-[#f2f4f6] hover:bg-[#eceef1]'
                    }`}
                  >
                    <span className="flex items-center justify-center h-7">
                      <CarrierLogo src={c.logo_url} name={c.name} className="max-h-6 max-w-[64px]" />
                    </span>
                    <span className="text-[10px] font-medium text-gray-500">{c.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}

function Option({ active, label, sub, onClick, testId }: { active: boolean; label: string; sub: string; onClick: () => void; testId: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid={testId}
      aria-pressed={active}
      className={`w-full flex items-center justify-between rounded-xl px-5 py-4 text-left transition-colors ${
        active ? 'bg-[#fff1f5] ring-2 ring-[#ff9ebb]' : 'bg-[#f2f4f6] hover:bg-[#eceef1]'
      }`}
    >
      <span>
        <span className={`block text-[15px] font-semibold ${active ? 'text-[var(--action-primary)]' : 'text-[#333d4b]'}`}>{label}</span>
        <span className="block text-[13px] text-gray-500 mt-0.5">{sub}</span>
      </span>
      <ChevronRight className="w-4 h-4 text-gray-300 shrink-0" />
    </button>
  );
}

function Segment({ label, value, options, onChange, testId }: { label: string; value: string; options: { value: string; label: string }[]; onChange: (v: string) => void; testId: string }) {
  return (
    <div className="flex items-center gap-3" data-testid={testId}>
      <span className="w-8 shrink-0 text-[13px] font-medium text-gray-400">{label}</span>
      <div className="flex-1 grid grid-flow-col auto-cols-fr rounded-xl bg-[#f2f4f6] p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => onChange(o.value)}
            aria-pressed={value === o.value}
            data-testid={`${testId}-${o.value}`}
            className={`h-9 rounded-lg text-[13px] transition-colors ${
              value === o.value ? 'bg-white font-bold text-[#333d4b] shadow-[0_1px_3px_rgba(0,0,0,0.08)]' : 'font-medium text-gray-500'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function Row({ k, v, accent = false, strong = false }: { k: string; v: string; accent?: boolean; strong?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className={strong ? 'font-semibold text-[#333d4b]' : 'text-gray-500'}>{k}</dt>
      <dd className={`tabular-nums ${accent ? 'font-semibold text-[var(--action-primary)]' : strong ? 'font-bold text-[#191f28]' : 'font-medium text-[#333d4b]'}`}>{v}</dd>
    </div>
  );
}
