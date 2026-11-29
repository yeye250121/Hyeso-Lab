'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Check, ChevronDown, ChevronRight, HelpCircle, Loader2, ShieldCheck } from 'lucide-react';
import Navbar from '@/components/shared/Navbar';
import Footer from '@/components/shared/Footer';
import SuccessOverlay from '@/components/shared/SuccessOverlay';
import { LEAD_AGREEMENTS, formatPhone, isValidPhone } from '@/components/shared/LeadForm';
import { pushMyLead } from '@/components/shared/localActivity';
import { trackEvent } from '@/lib/analytics';
import CaseMarquee from '@/components/home/CaseMarquee';
import { CompareChart, type GiftCase } from '@/components/landing/PartnerLanding';

// 가전렌탈 지원금 상담 페이지(광고배너 도착지). 파트너 랜딩의 조각(막대 그래프·동의·완료 화면·지급 사례)을 다시 쓴다.
// 한 컬럼(480px), 분홍·흰색. 이름은 묻지 않는다.
export type InterestOption = { slug: string; name: string; icon: string | null };

const UNDECIDED = 'undecided';

function readMarketerCode(): string {
  if (typeof window === 'undefined') return '';
  const q = new URLSearchParams(window.location.search).get('m');
  if (q) return q.trim().slice(0, 40);
  const m = document.cookie.match(/(?:^|;\s*)hl_m=([^;]+)/);
  return m ? decodeURIComponent(m[1]).slice(0, 40) : '';
}

export default function RentalBenefit({ options, cases }: { options: InterestOption[]; cases: GiftCase[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [phone, setPhone] = useState('');
  const [agreements, setAgreements] = useState<Record<string, boolean>>({});
  const [agreementsOpen, setAgreementsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [doneId, setDoneId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [touched, setTouched] = useState(false);
  const formRef = useRef<HTMLElement>(null);
  const [formInView, setFormInView] = useState(false);

  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setFormInView(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // '상담 후 결정' 은 다른 선택과 같이 고를 수 없다
  const toggle = (slug: string) =>
    setPicked((cur) => {
      if (slug === UNDECIDED) return cur.includes(UNDECIDED) ? [] : [UNDECIDED];
      const rest = cur.filter((s) => s !== UNDECIDED);
      return rest.includes(slug) ? rest.filter((s) => s !== slug) : [...rest, slug];
    });

  const allAgreed = LEAD_AGREEMENTS.every((a) => agreements[a.key]);
  const requiredAgreed = LEAD_AGREEMENTS.filter((a) => a.required).every((a) => agreements[a.key]);
  const canSubmit = picked.length > 0 && isValidPhone(phone) && requiredAgreed;
  const toggleAll = (checked: boolean) => setAgreements(Object.fromEntries(LEAD_AGREEMENTS.map((a) => [a.key, checked])));
  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const submit = async () => {
    setTouched(true);
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);
    const chosen = options.filter((o) => picked.includes(o.slug));
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'electronics',
          phoneNumber: phone,
          applicantName: '',
          agreedMarketing: !!agreements.marketing,
          categorySlug: chosen.length === 1 ? chosen[0].slug : null,
          interests: chosen.map((o) => o.name),
          referrerUrl: window.location.href,
          marketerCode: readMarketerCode(),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json?.error ?? '신청 처리 중 문제가 생겼어요.');
      if (json.id) pushMyLead({ id: json.id, service: 'electronics', productName: null });
      trackEvent('lead_submit', { service: 'electronics', source: 'rental_benefit' });
      setDoneId(json.id ?? '');
    } catch (e) {
      setError(e instanceof Error ? e.message : '신청 처리 중 문제가 생겼어요.');
    } finally {
      setSubmitting(false);
    }
  };

  const done = doneId !== null;
  const col = 'max-w-[480px] mx-auto px-6';

  return (
    <div className="min-h-screen bg-white text-[#191f28]" data-testid="rental-benefit">
      {(submitting || done) && (
        <SuccessOverlay
          done={done}
          testId="benefit-done"
          caption="접수 완료"
          title="혜택연구소에서 전화 드릴게요"
          description={
            <p>
              <span className="font-semibold text-[#333d4b]">{phone}</span> 로 전화 드려요.
              <br />
              카카오톡으로 신청서 링크도 보냈어요.
            </p>
          }
          actions={
            <>
              <Link href={`/electronics/application?lead=${doneId}`} className="inline-flex items-center justify-center h-[52px] rounded-xl bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] text-white font-semibold transition-colors">
                지금 바로 신청서 작성하기
              </Link>
              <Link href="/electronics" className="inline-flex items-center justify-center h-[52px] rounded-xl bg-[#f2f4f6] hover:bg-[#eceef1] text-[#333d4b] font-semibold transition-colors">
                완료
              </Link>
            </>
          }
        />
      )}

      {/* 히어로 */}
      <div className="bg-gradient-to-b from-[#fff1f5] via-[#fff6f8] to-white">
        <Navbar />
        <section className={`${col} pt-10 pb-6 text-center`}>
          <p className="text-[14px] font-semibold text-[var(--action-primary)]">가전렌탈은 혜소에서</p>
          <h1 className="mt-3 text-[30px] leading-[1.35] font-bold tracking-[-0.02em] break-keep">
            같은 제품, 같은 비용.
            <br />
            혜택은 <span className="text-[var(--action-primary)]">더 많이</span>
          </h1>
          <button type="button" onClick={scrollToForm} data-testid="benefit-hero-cta" className="mt-7 w-full h-14 rounded-2xl bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] text-white text-[17px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors">
            내 혜택 확인하기 <ArrowRight className="w-5 h-5" />
          </button>
          <Link href="/electronics" className="mt-4 inline-flex items-center gap-0.5 text-[14px] text-[#6b7684] hover:text-[#333d4b]">
            직접 상품 비교하기 <ChevronRight className="w-4 h-4" />
          </Link>
          <Image src="/landing/rental-lineup.webp" alt="렌탈할 수 있는 가전" width={1200} height={839} priority className="mt-6 w-[70%] mx-auto h-auto translate-x-[4%]" />
        </section>
      </div>

      {/* 왜 더 주는지 */}
      <section className="bg-[#f9fafb] py-14">
        <div className={col}>
          <h2 className="text-[22px] leading-[1.4] font-bold break-keep">
            어디서 해도 렌탈료는 같아요
            <br />
            <span className="text-[var(--action-primary)]">혜택</span>만 달라요
          </h2>
          <p className="mt-2 text-[14px] text-[#6b7684] break-keep">광고비와 중간 마진을 쓰지 않고 혜택으로 돌려드려요.</p>
          <CompareChart word="혜택" />

          <div className="mt-5 rounded-[20px] bg-white p-5 ring-[1.5px] ring-[var(--action-primary)]">
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-[#fff1f5] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-[var(--action-primary)]" />
              </span>
              <div>
                <p className="text-[13px] text-[#6b7684]">혜택연구소보다 더 주는 곳이 있다면</p>
                <p className="text-[19px] font-bold">
                  차액의 <span className="text-[var(--action-primary)]">120%</span>를 보상해요
                </p>
              </div>
            </div>
            <p className="mt-3 text-[12px] leading-[1.6] text-[#8b95a1] break-keep">같은 모델·약정·관리·할인 조건 기준이에요. 프로모션에 따라 렌탈료가 달라질 수 있어요.</p>
          </div>
        </div>
      </section>

      {/* 상담 폼 */}
      <section ref={formRef} className="py-14 scroll-mt-16" data-testid="benefit-form">
        <div className={col}>
          <h2 className="text-[24px] leading-[1.4] font-bold break-keep">
            내게 맞는 혜택,
            <br />
            상담으로 확인하세요
          </h2>
          <p className="mt-2 text-[14px] text-[#6b7684]">필요한 가전만 고르세요. 모델명은 몰라도 괜찮아요.</p>

          <div className="mt-8 flex items-baseline justify-between">
            <p className="text-[15px] font-semibold">어떤 가전이 필요하세요?</p>
            <p className="text-[12px] text-[#8b95a1]">여러 개 선택 가능</p>
          </div>
          <ul className="mt-3 grid grid-cols-3 gap-2">
            {[...options, { slug: UNDECIDED, name: '상담 후 결정', icon: null }].map((o) => {
              const on = picked.includes(o.slug);
              return (
                <li key={o.slug}>
                  <button type="button" onClick={() => toggle(o.slug)} aria-pressed={on} data-testid={`benefit-opt-${o.slug}`} className={`relative w-full rounded-2xl px-2 pt-4 pb-3 flex flex-col items-center gap-1.5 transition-colors ${on ? 'bg-[#fff1f5] ring-[1.5px] ring-[var(--action-primary)]' : 'bg-[#f4f5f7] hover:bg-[#eceef1]'}`}>
                    <span className={`absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center ${on ? 'bg-[var(--action-primary)] text-white' : 'bg-white text-transparent border border-[#d1d6db]'}`}>
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                    <span className="relative w-14 h-14 flex items-center justify-center">
                      {o.icon ? <Image src={o.icon} alt="" fill sizes="56px" className="object-contain mix-blend-multiply" /> : <HelpCircle className="w-7 h-7 text-[#b0b8c1]" strokeWidth={1.5} />}
                    </span>
                    <span className={`text-[13px] font-medium leading-tight break-keep ${on ? 'text-[#191f28]' : 'text-[#4e5968]'}`}>{o.name}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <label className="mt-7 block text-[13px] text-[#6b7684]" htmlFor="benefit-phone">연락처</label>
          <input id="benefit-phone" type="tel" inputMode="numeric" autoComplete="tel" value={phone} onChange={(e) => setPhone(formatPhone(e.target.value))} placeholder="휴대폰 번호" data-testid="benefit-phone" className="mt-1.5 w-full h-14 rounded-2xl bg-[#f4f5f7] px-4 text-[16px] outline-none focus:ring-[1.5px] focus:ring-[var(--action-primary)] placeholder:text-[#b0b8c1]" />
          <p className="mt-1.5 text-[12px] text-[#8b95a1]">이름은 묻지 않아요.</p>

          <div className="mt-3 rounded-2xl bg-[#f4f5f7] px-4 py-3">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <span className={`w-6 h-6 rounded-full flex items-center justify-center ${allAgreed ? 'bg-[var(--action-primary)] text-white' : 'bg-white text-[#d1d6db] border border-[#e5e8eb]'}`}>
                  <Check className="w-3.5 h-3.5" strokeWidth={3} />
                </span>
                <input type="checkbox" className="sr-only" checked={allAgreed} onChange={(e) => toggleAll(e.target.checked)} data-testid="benefit-agree-all" />
                <span className="text-[14px] font-medium">전체 동의</span>
              </label>
              <button type="button" onClick={() => setAgreementsOpen((v) => !v)} aria-expanded={agreementsOpen} aria-label="약관 보기" className="p-1 text-[#8b95a1]">
                <ChevronDown className={`w-5 h-5 transition-transform ${agreementsOpen ? 'rotate-180' : ''}`} />
              </button>
            </div>
            {agreementsOpen && (
              <ul className="mt-3 pt-3 border-t border-[#e5e8eb] space-y-2.5">
                {LEAD_AGREEMENTS.map((a) => (
                  <li key={a.key}>
                    <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[#4e5968]">
                      <input type="checkbox" checked={!!agreements[a.key]} onChange={(e) => setAgreements({ ...agreements, [a.key]: e.target.checked })} className="w-4 h-4 accent-[var(--action-primary)]" />
                      <span>
                        <span className={a.required ? '' : 'text-[#8b95a1]'}>({a.required ? '필수' : '선택'})</span> {a.label}
                      </span>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {touched && !canSubmit && (
            <p className="mt-2 text-[13px] text-[#f04452]" data-testid="benefit-error">
              {picked.length === 0 ? '필요한 가전을 골라주세요.' : !isValidPhone(phone) ? '휴대폰 번호를 확인해 주세요.' : '필수 약관에 동의해 주세요.'}
            </p>
          )}
          {error && <p className="mt-2 text-[13px] text-[#f04452]">{error}</p>}

          <button type="button" onClick={submit} disabled={submitting} data-testid="benefit-submit" className={`mt-4 w-full h-14 rounded-2xl text-[16px] font-semibold text-white transition-colors flex items-center justify-center gap-2 ${canSubmit ? 'bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)]' : 'bg-[#ffc2d1]'}`}>
            {submitting && <Loader2 className="w-5 h-5 animate-spin" />} 무료 상담 신청하기
          </button>
          <p className="mt-3 text-center text-[12px] text-[#8b95a1]">상담 신청만으로 계약되지 않아요</p>
        </div>
      </section>

      {cases.length > 0 && <CaseMarquee cases={cases} title="혜택 지급 사례" className="pb-16" />}

      <Footer />

      {/* 폼이 안 보이는 동안 하단 고정 버튼(모바일) */}
      <div className={`md:hidden fixed inset-x-0 bottom-0 z-40 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] bg-gradient-to-t from-white via-white to-transparent transition-all duration-300 ${formInView || done ? 'translate-y-full opacity-0 pointer-events-none' : ''}`}>
        <button type="button" onClick={scrollToForm} className="w-full h-[52px] rounded-2xl bg-[var(--action-primary)] text-white text-[16px] font-semibold">
          내 혜택 확인하기
        </button>
      </div>
    </div>
  );
}
