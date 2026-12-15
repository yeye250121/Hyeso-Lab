'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { addonLabel, giftLabel, effectiveFee } from '@/lib/internetApi';
import type { InternetPick } from '@/lib/internetPicks';
import CarrierLogo from './CarrierLogo';

// 인터넷 메인의 상황별 추천 선반. 카드를 가로로 넘겨 본다.
// 첫 카드는 본문 왼쪽 선에 맞추고, 오른쪽은 본문 여백(px-6)을 넘어 페이지 틀 끝까지 흘려 다음 카드가 걸쳐 보이게 한다.
// 데스크톱은 아래 화살표로, 모바일은 손가락으로 넘긴다(스냅).
export default function RecommendShelf({ picks }: { picks: InternetPick[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
    update();
    el.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      el.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const move = (dir: 1 | -1) => {
    const el = ref.current;
    const card = el?.querySelector('li');
    if (!el || !card) return;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + 20), behavior: 'smooth' });
  };

  if (picks.length === 0) return null;
  return (
    <section data-testid="pick-shelf">
      <h2 className="text-[20px] lg:text-[25px] font-bold leading-snug tracking-[-0.01em]">
        <span className="text-[#191f28]">상황별 추천.</span>{' '}
        <span className="text-[#8b95a1]">비교는 저희가 끝냈어요.</span>
      </h2>

      <ul
        ref={ref}
        className="mt-5 lg:mt-7 flex gap-3 lg:gap-5 overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 px-6 scroll-px-6 py-2"
      >
        {picks.map((p, i) => {
          const lead = i === 0;
          const eff = effectiveFee(p.product);
          const tone = lead
            ? { card: 'bg-[#191f28] text-white', dim: 'text-white/60', line: 'border-white/15', link: 'text-white/80 hover:text-white' }
            : { card: 'bg-[#f4f5f7] text-[#191f28]', dim: 'text-[#6b7684]', line: 'border-[#e5e8eb]', link: 'text-[#4e5968] hover:text-[#191f28]' };
          return (
            <li
              key={p.key}
              data-testid="pick-card"
              className={`snap-start shrink-0 w-[80vw] max-w-[330px] lg:w-[372px] lg:max-w-none h-[430px] lg:h-[480px] rounded-[24px] p-6 lg:p-7 flex flex-col transition-transform duration-300 lg:hover:scale-[1.012] ${tone.card}`}
            >
              <p className={`text-[12px] font-semibold ${tone.dim}`}>{p.eyebrow}</p>
              <p className="mt-1.5 text-[22px] lg:text-[24px] font-bold leading-tight">
                {p.product.speed}
                {p.product.addon_type === 'tv' ? ' + TV' : ' 인터넷만'}
              </p>
              <p className={`mt-1 text-[13px] ${tone.dim}`}>{p.sub}</p>

              <div className="mt-auto">
                {/* 로고는 배경 없이 그대로 얹는다. 어두운 카드에서는 흰색 단색으로 바꿔 보이게 한다 */}
                <CarrierLogo
                  src={p.carrier.logo_url}
                  name={p.carrier.name}
                  className={`h-6 w-auto max-w-[96px] ${lead ? '[filter:brightness(0)_invert(1)] !text-white' : ''}`}
                />
                <p className={`mt-2 text-[12px] font-medium ${tone.dim}`}>{p.reason}</p>
                <p className={`mt-5 text-[11px] ${tone.dim}`}>{eff != null ? '사은품 반영 체감가' : '월 요금'}</p>
                <p className="mt-0.5 text-[31px] lg:text-[34px] font-bold tabular-nums leading-none tracking-[-0.02em]" data-testid="pick-price">
                  월 {(eff ?? p.product.monthly_fee).toLocaleString()}원
                </p>
                <p className={`mt-2.5 text-[12px] tabular-nums ${tone.dim}`}>
                  {addonLabel(p.product)} · 실제 월 {p.product.monthly_fee.toLocaleString()}원
                </p>
                <p className="mt-2 text-[15px] font-bold tabular-nums" data-testid="pick-gift">
                  <span className={`mr-1.5 text-[12px] font-medium ${tone.dim}`}>사은품</span>
                  {giftLabel(p.product)}
                </p>

                <div className={`mt-5 pt-4 border-t flex items-center justify-between ${tone.line}`}>
                  <Link href={p.compareHref} data-testid="pick-compare" className={`inline-flex items-center gap-0.5 text-[13px] font-medium ${tone.link}`}>
                    다른 통신사와 비교 <ChevronRight className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/internet/application?product=${p.product.id}`}
                    data-testid="pick-apply"
                    className={`inline-flex items-center justify-center h-10 px-5 rounded-full text-[13px] font-bold transition-colors ${
                      lead ? 'bg-[var(--action-primary)] text-white hover:bg-[var(--action-primary-hover)]' : 'bg-[#191f28] text-white hover:bg-[#333d4b]'
                    }`}
                  >
                    신청하기
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="hidden lg:flex justify-end gap-3 mt-4">
        {([[-1, ChevronLeft, edge.start, '이전'], [1, ChevronRight, edge.end, '다음']] as const).map(([dir, Icon, off, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => move(dir)}
            disabled={off}
            aria-label={`${label} 추천`}
            data-testid={`pick-${dir === 1 ? 'next' : 'prev'}`}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-[#e8ebed] text-[#4e5968] transition-colors hover:bg-[#d9dde1] disabled:opacity-40 disabled:hover:bg-[#e8ebed]"
          >
            <Icon className="w-5 h-5" strokeWidth={2.4} />
          </button>
        ))}
      </div>
    </section>
  );
}
