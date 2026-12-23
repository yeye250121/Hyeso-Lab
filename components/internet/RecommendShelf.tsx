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
// 파트너 랜딩(/m/코드)에도 같은 선반을 쓴다. 거기는 다크 모드가 있어서 색을 --l-* 변수(폴백 = 여기 원래 색)로 쓴다.
// arrows='always' 는 화면 폭과 관계없이 화살표를 보여준다(랜딩은 데스크톱에서도 480px 한 단이라 손가락으로 못 넘긴다).
export default function RecommendShelf({ picks, arrows = 'desktop' }: { picks: InternetPick[]; arrows?: 'desktop' | 'always' }) {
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
  // 랜딩(480px 한 단): 화면이 넓어도 데스크톱 크기로 커지지 않게 하고, 글자는 랜딩 단계(22·15·13)에 맞춘다
  const narrow = arrows === 'always';
  const z = narrow
    ? { h2: 'text-[22px] leading-[1.35] tracking-[-0.02em] break-keep', ul: 'mt-4 gap-3', card: 'w-[80vw] max-w-[330px] h-[430px] rounded-[20px] p-6', speed: 'text-[22px]', price: 'text-[30px]', note: 'text-[13px]', small: 'text-[13px]' }
    : { h2: 'text-[20px] lg:text-[25px] leading-snug tracking-[-0.01em]', ul: 'mt-5 lg:mt-7 gap-3 lg:gap-5', card: 'w-[80vw] max-w-[330px] lg:w-[372px] lg:max-w-none h-[430px] lg:h-[480px] rounded-[24px] p-6 lg:p-7', speed: 'text-[22px] lg:text-[24px]', price: 'text-[31px] lg:text-[34px]', note: 'text-[12px]', small: 'text-[11px]' };
  return (
    <section data-testid="pick-shelf">
      <h2 className={`font-bold ${z.h2}`}>
        <span className="text-[var(--l-text,#191f28)]">상황별 추천.</span>{' '}
        <span className="text-[var(--l-muted-2,#8b95a1)]">비교는 저희가 끝냈어요.</span>
      </h2>

      <ul
        ref={ref}
        className={`${z.ul} flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden -mx-6 px-6 scroll-px-6 py-2`}
      >
        {picks.map((p, i) => {
          const lead = i === 0;
          const eff = effectiveFee(p.product);
          const tone = lead
            ? { card: 'bg-[var(--l-lead,#191f28)] text-white', dim: 'text-white/60', line: 'border-white/15', link: 'text-white/80 hover:text-white' }
            : { card: 'bg-[var(--l-sub,#f4f5f7)] text-[var(--l-text,#191f28)]', dim: 'text-[var(--l-muted,#6b7684)]', line: 'border-[var(--l-line,#e5e8eb)]', link: 'text-[var(--l-text-3,#4e5968)] hover:text-[var(--l-text,#191f28)]' };
          return (
            <li
              key={p.key}
              data-testid="pick-card"
              className={`snap-start shrink-0 ${z.card} flex flex-col transition-transform duration-300 lg:hover:scale-[1.012] ${tone.card}`}
            >
              <p className={`${z.note} font-semibold ${tone.dim}`}>{p.eyebrow}</p>
              <p className={`mt-1.5 ${z.speed} font-bold leading-tight`}>
                {p.product.speed}
                {p.product.addon_type === 'tv' ? ' + TV' : ' 인터넷만'}
              </p>
              <p className={`mt-1 text-[13px] ${tone.dim}`}>{p.sub}</p>

              <div className="mt-auto">
                {/* 로고는 배경 없이 그대로 얹는다. 어두운 카드에서는 흰색 단색으로 바꿔 보이게 한다 */}
                <span data-pick-logo className="block">
                  <CarrierLogo
                    src={p.carrier.logo_url}
                    name={p.carrier.name}
                    className={`h-6 w-auto max-w-[96px] ${lead ? '[filter:brightness(0)_invert(1)] !text-white' : ''}`}
                  />
                </span>
                <p className={`mt-2 ${z.note} font-medium ${tone.dim}`}>{p.reason}</p>
                <p className={`mt-5 ${z.small} ${tone.dim}`}>{eff != null ? '사은품 반영 체감가' : '월 요금'}</p>
                <p className={`mt-0.5 ${z.price} font-bold tabular-nums leading-none tracking-[-0.02em]`} data-testid="pick-price">
                  월 {(eff ?? p.product.monthly_fee).toLocaleString()}원
                </p>
                <p className={`mt-2.5 ${z.note} tabular-nums ${tone.dim}`}>
                  {addonLabel(p.product)} · 실제 월 {p.product.monthly_fee.toLocaleString()}원
                </p>
                <p className="mt-2 text-[15px] font-bold tabular-nums" data-testid="pick-gift">
                  <span className={`mr-1.5 ${z.note} font-medium ${tone.dim}`}>사은품</span>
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
                      lead ? 'bg-[var(--action-primary)] text-white hover:bg-[var(--action-primary-hover)]' : 'bg-[var(--l-text,#191f28)] text-[var(--l-card,#ffffff)] hover:opacity-85'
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

      <div className={`${arrows === 'always' ? 'flex' : 'hidden lg:flex'} justify-end gap-3 mt-4`}>
        {([[-1, ChevronLeft, edge.start, '이전'], [1, ChevronRight, edge.end, '다음']] as const).map(([dir, Icon, off, label]) => (
          <button
            key={label}
            type="button"
            onClick={() => move(dir)}
            disabled={off}
            aria-label={`${label} 추천`}
            data-testid={`pick-${dir === 1 ? 'next' : 'prev'}`}
            className="flex items-center justify-center w-9 h-9 rounded-full bg-[var(--l-sub,#e8ebed)] text-[var(--l-text-3,#4e5968)] transition-colors hover:bg-[var(--l-sub-hover,#d9dde1)] disabled:opacity-40 disabled:hover:bg-[var(--l-sub,#e8ebed)]"
          >
            <Icon className="w-5 h-5" strokeWidth={2.4} />
          </button>
        ))}
      </div>
    </section>
  );
}
