'use client'

import AgreementDocButton from '@/components/apply/AgreementDocButton'
import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Check, ChevronDown, Loader2, Phone, Sun, Moon } from 'lucide-react'
import { LEAD_AGREEMENTS, formatPhone, isValidPhone } from '@/components/shared/LeadForm'
import SuccessOverlay from '@/components/shared/SuccessOverlay'
import Footer from '@/components/shared/Footer'
import { pushMyLead } from '@/components/shared/localActivity'
import { trackEvent } from '@/lib/analytics'
import PretendardLink from '@/components/home/PretendardLink'
import CaseMarquee from '@/components/home/CaseMarquee'
import RecommendShelf from '@/components/internet/RecommendShelf'
import type { InternetPick } from '@/lib/internetPicks'

// 파트너 랜딩. 약속 한 줄(차액 120% 보상) → 상황별 추천 선반 → 번호 폼 → 왜 가능한가(광고비 0) → 사은품 표 → 절차 → 조건 → 공통 푸터.
// 데스크톱에서도 모바일 폭(480px) 한 컬럼으로 보여준다. 추천인은 코드로만 잡고 화면엔 안 보인다.
// 토스식: 흰/연회색 섹션을 번갈아 쓰고, 큰 숫자는 120% 하나, 분홍 CTA 하나. 글자는 작고 무게는 가볍게.
export type LandingService = 'internet' | 'electronics'
type Carrier = { name: string; gift: number; voucher: number }
export type GiftCase = { name: string; region: string | null; product: string; amount: number; date: string }
type Catalog = { brands: string[]; categories: { slug: string; name: string }[]; productCount: number }

const LOGO = 'https://urxbdqmrsfzmztkacfiv.supabase.co/storage/v1/object/public/HYESO-LAB/logos/hyeso.png'
const SERVICES: { key: LandingService; label: string }[] = [
  { key: 'internet', label: '인터넷·TV' },
  { key: 'electronics', label: '가전렌탈' },
]
export const THEME_KEY = 'landing-theme'
// 다크용 워드마크: 분홍 마크는 그대로, 검은 글자만 밝게 바꾼 사본(public/brand). 360×132, 변환 없이 그대로 서빙(unoptimized) —
// Vercel 이미지 최적화 한도에 걸리면(402) 새 원본 이미지는 깨지기 때문
const LOGO_DARK = '/brand/hyeso-dark.png'
const LINEUP_IMAGE = '/landing/rental-lineup.webp'

const won = (n: number) => `${n.toLocaleString('ko-KR')}원`
const man = (n: number) => (n % 10000 === 0 ? `${n / 10000}만원` : won(n))

// 글자 단계(랜딩 전체 공통). 새 요소도 이 안에서 고른다.
// 섹션 제목 22/700 · 섹션 설명 15/400 · 소제목 15/600 · 본문·목록 15 · 보조 13 · 버튼·입력 16 · 강조 금액 18/700
const T_TITLE = 'text-[22px] leading-[1.35] font-bold tracking-[-0.02em] text-[var(--l-text,#191f28)] break-keep'
const T_SUB = 'mt-2 text-[15px] leading-[1.6] text-[var(--l-muted,#6b7684)] break-keep'
const T_LABEL = 'text-[15px] font-semibold text-[var(--l-text-2,#333d4b)]'
const T_NOTE = 'text-[13px] leading-[1.5] text-[var(--l-muted-2,#8b95a1)] break-keep'

export default function PartnerLanding({
  code,
  initialService,
  maxGift,
  carriers,
  catalog,
  cases,
  picks,
}: {
  code: string
  initialService: LandingService | null
  maxGift: number
  carriers: Carrier[]
  catalog: Catalog
  cases: GiftCase[]
  picks: InternetPick[]
}) {
  const [service, setService] = useState<LandingService | null>(initialService)
  const [existing, setExisting] = useState<'new' | 'existing' | null>(null)
  const [phone, setPhone] = useState('')
  // 다크 모드: 저장값 > 시스템 설정 > 라이트. 첫 페인트는 page.tsx 의 인라인 스크립트가 html 속성으로 맞춰 두고, 여기서 이어받는다.
  const [theme, setTheme] = useState<'light' | 'dark'>('light')
  useEffect(() => {
    try {
      const stored = localStorage.getItem(THEME_KEY)
      const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
      setTheme(stored === 'dark' || stored === 'light' ? stored : system)
    } catch {}
  }, [])
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    setTheme(next)
    try { localStorage.setItem(THEME_KEY, next) } catch {}
    if (next === 'dark') document.documentElement.dataset.landingTheme = 'dark'
    else delete document.documentElement.dataset.landingTheme
  }
  const [agreements, setAgreements] = useState<Record<string, boolean>>({})
  const [agreementsOpen, setAgreementsOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [doneId, setDoneId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [touched, setTouched] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)
  const [formInView, setFormInView] = useState(false)

  // 폼이 화면에 보이면 하단 고정 CTA 를 숨긴다
  useEffect(() => {
    const el = formRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setFormInView(e.isIntersecting), { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const allAgreed = LEAD_AGREEMENTS.every((a) => agreements[a.key])
  const requiredAgreed = LEAD_AGREEMENTS.filter((a) => a.required).every((a) => agreements[a.key])
  const canSubmit = !!service && !!existing && isValidPhone(phone) && requiredAgreed
  const toggleAll = (checked: boolean) => {
    const next: Record<string, boolean> = {}
    for (const a of LEAD_AGREEMENTS) next[a.key] = checked
    setAgreements(next)
  }
  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const submit = async () => {
    setTouched(true)
    if (!canSubmit || submitting) return
    setSubmitting(true)
    setError(null)
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service,
          phoneNumber: phone,
          applicantName: '',
          agreedMarketing: !!agreements.marketing,
          referrerUrl: typeof window !== 'undefined' ? window.location.href : null,
          marketerCode: code,
          existingService: existing,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json?.error ?? '신청 처리 중 문제가 생겼어요.')
      if (json.id && service) pushMyLead({ id: json.id, service, productName: null })
      trackEvent('lead_submit', { service: service ?? '', source: 'landing', partner: code, existing: existing ?? undefined })
      setDoneId(json.id ?? '')
    } catch (e) {
      setError(e instanceof Error ? e.message : '신청 처리 중 문제가 생겼어요.')
    } finally {
      setSubmitting(false)
    }
  }

  const done = doneId !== null
  const applicationHref = service === 'internet' ? `/internet/application?lead=${doneId}` : `/electronics/application?lead=${doneId}`
  const chip = (active: boolean) => `h-[52px] rounded-2xl text-center px-4 transition-colors ${active ? 'bg-[var(--l-pink-soft,#fff1f5)] ring-[1.5px] ring-[var(--action-primary)]' : 'bg-[var(--l-sub,#f2f4f6)] hover:bg-[var(--l-sub-hover,#eceef1)]'}`

  return (
    <div className="landing-root min-h-screen bg-[var(--l-outer,#f2f4f6)] text-[var(--l-text,#191f28)]" data-theme={theme} data-testid="partner-landing">
      <PretendardLink />
      <div className="max-w-[480px] mx-auto min-h-screen bg-[var(--l-card,#ffffff)] md:shadow-[0_0_40px_rgba(0,0,0,0.06)]">
      {(submitting || done) && (
        <SuccessOverlay
          done={done}
          testId="landing-done"
          caption="접수 완료"
          title="혜택연구소에서 전화 드릴게요"
          description={
            <p>
              <span className="font-semibold text-[var(--l-text-2,#333d4b)]">{phone}</span> 로 전화 드려요.
              <br />
              카카오톡으로 신청서 링크도 보냈어요.
            </p>
          }
          actions={
            <>
              <Link href={applicationHref} data-testid="landing-done-application" className="inline-flex items-center justify-center h-[52px] rounded-xl bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] text-white font-semibold transition-colors">
                지금 바로 신청서 작성하기
              </Link>
              <Link href="/" className="inline-flex items-center justify-center h-[52px] rounded-xl bg-[var(--l-sub,#f2f4f6)] hover:bg-[var(--l-sub-hover,#eceef1)] text-[var(--l-text-2,#333d4b)] font-semibold transition-colors">
                완료
              </Link>
            </>
          }
        />
      )}

      {/* 상단 띠: 약속 한 줄 */}
      <div className="sticky top-0 z-30 bg-[var(--l-pink-soft,#fff1f5)] text-center h-10 flex items-center justify-center text-[13px] font-medium text-[#ff5c8a]" data-testid="landing-topbar">
        타사보다 혜택이 적으면 차액 120% 보상
        <button type="button" onClick={toggleTheme} aria-label={theme === 'dark' ? '라이트 모드로' : '다크 모드로'} data-testid="landing-theme-toggle" className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-[#ff5c8a]/80 hover:bg-[var(--action-primary)]/10 transition-colors">
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>

      {/* 히어로 */}
      <section className="px-6 py-16 text-center">
        <Image src={LOGO} alt="혜택연구소" width={720} height={264} priority className="l-light h-6 w-auto mx-auto" />
        <Image src={LOGO_DARK} alt="" aria-hidden width={360} height={132} unoptimized className="l-dark h-6 w-auto mx-auto" />
        <p className="mt-6 text-[16px] font-medium text-[var(--l-muted-2,#8b95a1)]">혜소보다 더 주면</p>
        <p className="mt-1 leading-none">
          <span className="text-[22px] font-bold tracking-[-0.02em] text-[var(--l-text,#191f28)] align-middle">차액의</span>{' '}
          <span className="text-[56px] font-bold tracking-[-0.03em] text-[var(--action-primary)] align-middle" data-testid="landing-120">120%</span>
        </p>
        <p className="mt-1 text-[22px] font-bold tracking-[-0.02em] text-[var(--l-text,#191f28)]">보상해드려요.</p>
        {maxGift > 0 && (
          <p className="mt-4 text-[15px] text-[var(--l-muted,#6b7684)]">
            인터넷 최대 지원금 <span className="text-[18px] font-bold text-[var(--l-text-2,#333d4b)] tabular-nums">{won(maxGift)}</span>
          </p>
        )}
        <button type="button" onClick={scrollToForm} className="mt-6 w-full h-[52px] rounded-2xl bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] text-white text-[16px] font-semibold transition-colors" data-testid="landing-cta-top">
          내 사은품 확인하기
        </button>
        <p className={`mt-3 ${T_NOTE}`}>동일 상품 · 약정 · 관리 조건 기준</p>
      </section>

      {/* 상황별 추천: 인터넷 탭의 추천 선반을 그대로 쓴다. 카드에서 바로 비교·신청으로 간다(파트너 코드는 쿠키 hl_m 으로 이어진다) */}
      {picks.length > 0 && (
        <section className="bg-[var(--l-soft,#f9fafb)] px-6 py-16 overflow-hidden" data-testid="landing-picks">
          <RecommendShelf picks={picks} arrows="always" />
        </section>
      )}

      {/* 폼 */}
      <section ref={formRef} id="form" className="px-6 py-16 scroll-mt-10" data-testid="landing-form">
        <h2 className={T_TITLE}>내 사은품 확인하기</h2>
        <p className={T_SUB}>번호만 남기면 혜택연구소에서 전화 드려요.</p>

        <p className={`mt-6 ${T_LABEL}`}>찾는 혜택</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {SERVICES.map((s) => {
            const active = service === s.key
            return (
              <button key={s.key} type="button" onClick={() => setService(s.key)} data-testid={`landing-service-${s.key}`} className={chip(active)}>
                <span className={`block text-[15px] font-semibold ${active ? 'text-[var(--action-primary)]' : 'text-[var(--l-text-2,#333d4b)]'}`}>{s.label}</span>
              </button>
            )
          })}
        </div>

        <p className={`mt-6 ${T_LABEL}`}>지금 쓰는 게 있나요?</p>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {(
            [
              ['new', '처음이에요'],
              ['existing', '쓰는 중이에요'],
            ] as const
          ).map(([k, label]) => {
            const active = existing === k
            return (
              <button key={k} type="button" onClick={() => setExisting(k)} data-testid={`landing-existing-${k}`} className={chip(active)}>
                <span className={`block text-[15px] font-semibold ${active ? 'text-[var(--action-primary)]' : 'text-[var(--l-text-2,#333d4b)]'}`}>{label}</span>
              </button>
            )
          })}
        </div>

        <label className="sr-only" htmlFor="landing-phone">휴대폰 번호</label>
        <input
          id="landing-phone"
          type="tel"
          inputMode="numeric"
          autoComplete="tel"
          value={phone}
          onChange={(e) => setPhone(formatPhone(e.target.value))}
          placeholder="휴대폰 번호"
          data-testid="landing-phone"
          className={`mt-6 w-full h-[52px] px-4 rounded-2xl bg-[var(--l-sub,#f2f4f6)] text-[16px] font-medium placeholder:font-normal placeholder:text-[var(--l-faint,#b0b8c1)] focus:outline-none focus:ring-[1.5px] ${touched && !isValidPhone(phone) ? 'ring-[1.5px] ring-[#f04452]' : 'focus:ring-[var(--action-primary)]'}`}
        />

        {/* 동의 */}
        <div className="mt-2 rounded-2xl bg-[var(--l-sub,#f2f4f6)] px-4 py-3">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <span className={`w-6 h-6 rounded-full flex items-center justify-center ${allAgreed ? 'bg-[var(--action-primary)] text-white' : 'bg-[var(--l-card,#ffffff)] text-[var(--l-line-strong,#d1d6db)] border border-[var(--l-line,#e5e8eb)]'}`}>
                <Check className="w-3.5 h-3.5" strokeWidth={3} />
              </span>
              <input type="checkbox" className="sr-only" checked={allAgreed} onChange={(e) => toggleAll(e.target.checked)} data-testid="landing-agree-all" />
              <span className="text-[15px] font-medium">전체 동의</span>
            </label>
            <button type="button" onClick={() => setAgreementsOpen((v) => !v)} aria-expanded={agreementsOpen} className="p-1 text-[var(--l-muted-2,#8b95a1)]">
              <ChevronDown className={`w-5 h-5 transition-transform ${agreementsOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
          {agreementsOpen && (
            <ul className="mt-3 pt-3 border-t border-[var(--l-line,#e5e8eb)] space-y-2.5">
              {LEAD_AGREEMENTS.map((a) => (
                <li key={a.key} className="flex items-center justify-between">
                  <label className="flex items-center gap-2.5 cursor-pointer text-[13px] text-[var(--l-text-3,#4e5968)]">
                    <input type="checkbox" checked={!!agreements[a.key]} onChange={(e) => setAgreements({ ...agreements, [a.key]: e.target.checked })} className="w-4 h-4 accent-[var(--action-primary)]" />
                    <span>
                      <span className={a.required ? 'text-[var(--l-text-3,#4e5968)]' : 'text-[var(--l-muted-2,#8b95a1)]'}>({a.required ? '필수' : '선택'})</span> {a.label}
                    </span>
                  </label>
                  <AgreementDocButton k={a.key} context="lead" />
                </li>
              ))}
            </ul>
          )}
        </div>

        {touched && !canSubmit && <p className="mt-2 text-[13px] text-[#f04452]" data-testid="landing-error">{!service ? '찾는 혜택을 골라주세요.' : !existing ? '지금 쓰고 있는지 알려주세요.' : !isValidPhone(phone) ? '휴대폰 번호를 확인해주세요.' : '필수 약관에 동의해주세요.'}</p>}
        {error && <p className="mt-2 text-[13px] text-[#f04452]">{error}</p>}

        <button type="button" onClick={submit} disabled={submitting} data-testid="landing-submit" className={`mt-4 w-full h-[52px] rounded-2xl text-[16px] font-semibold text-white transition-colors flex items-center justify-center gap-2 ${canSubmit ? 'bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)]' : 'bg-[var(--l-pink-mid,#ffc7d6)]'}`}>
          {submitting && <Loader2 className="w-5 h-5 animate-spin" />} 무료로 사은품 확인하기
        </button>
      </section>

      {/* 왜 가능한가: 광고 모델을 쓰지 않는다 (연회색 섹션) */}
      <section className="bg-[var(--l-soft,#f9fafb)] px-6 py-16" data-testid="landing-why">
        <p className="text-[13px] font-semibold text-[var(--action-primary)]">어떻게 가능할까요?</p>
        <h2 className={`mt-1.5 ${T_TITLE}`}>
          광고 모델을 쓰지 않아요.
        </h2>
        <p className={T_SUB}>
          광고에 쓸 돈을 <span className="text-[var(--l-text-2,#333d4b)] font-medium">전부 고객에게</span> 돌려드려요.
          <br />
          그래서 더 드릴 수 있어요.
        </p>

        <CompareChart />

        <p className={`mt-3 ${T_NOTE}`}>월 요금은 어디나 같아요. 다른 건 사은품뿐.</p>
      </section>

      {/* 사은품 표. 위 섹션과 같은 연회색이라 위 여백 없이 이어 붙인다(금액은 누르면 뿅) */}
      {carriers.length > 0 && <GiftTable carriers={carriers} />}

      {/* 렌탈 가능한 가전 */}
      <RentalCatalog catalog={catalog} />

      {/* 지원금 지급 사례 (자동 롤링) */}
      {cases.length > 0 && <CaseMarquee cases={cases} />}

      {/* 절차 */}
      <section className="px-6 py-16">
        <h2 className={T_TITLE}>이렇게 진행돼요</h2>
        <ol className="mt-6 space-y-2">
          {[
            ['번호를 남겨요', '이름은 필요 없어요.'],
            ['혜택연구소에서 전화 드려요', '사은품 금액을 먼저 확정해 드려요.'],
            ['설치 후 현금으로 받아요', '정해진 금액이 계좌로 들어가요.'],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3.5 rounded-2xl bg-[var(--l-soft,#f9fafb)] px-4 py-4">
              <span className="w-6 h-6 shrink-0 rounded-full bg-[var(--l-pink-soft,#fff1f5)] text-[var(--action-primary)] text-[13px] font-semibold flex items-center justify-center">{i + 1}</span>
              <div>
                <p className={T_LABEL}>{t}</p>
                <p className={`mt-0.5 ${T_NOTE}`}>{d}</p>
              </div>
            </li>
          ))}
        </ol>

        <details className="group mt-2 rounded-2xl bg-[var(--l-soft,#f9fafb)] px-4" data-testid="landing-terms">
          <summary className="flex items-center justify-between py-4 cursor-pointer list-none text-[15px] font-semibold text-[var(--l-text-2,#333d4b)]">
            120% 보상, 꼭 알아두세요
            <ChevronDown className="w-5 h-5 text-[var(--l-muted-2,#8b95a1)] transition-transform group-open:rotate-180" />
          </summary>
          <ul className="pb-4 space-y-1.5 text-[13px] leading-relaxed text-[var(--l-muted,#6b7684)] list-disc pl-4">
            <li>같은 통신사·상품·약정·관리 조건으로 비교해요.</li>
            <li>설치 전에 다른 곳의 견적(문자·카톡 캡처 등)을 보여주시면 차액의 120%를 사은품에 더해드려요.</li>
            <li>사은품은 설치 완료 후 지급돼요. 렌탈료·프로모션은 접수일 기준이에요.</li>
            <li>카드 할인 조건부 가격, 중복 불가 이벤트는 비교 대상이 아니에요.</li>
          </ul>
        </details>
      </section>

      {/* 공통 푸터 */}
      <div className="pb-24">
        <Footer logoSrc={theme === 'dark' ? LOGO_DARK : undefined} compact />
      </div>
      </div>

      {/* 하단 고정 CTA (폼이 안 보일 때만) */}
      {!formInView && !done && (
        <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] z-30 px-6 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 bg-gradient-to-t from-[var(--l-card,#ffffff)] from-60% to-transparent">
          <div className="flex gap-2">
            <a href="tel:01074694385" aria-label="전화하기" className="w-[52px] h-[52px] shrink-0 rounded-2xl bg-[var(--l-sub,#f2f4f6)] flex items-center justify-center text-[var(--l-text-2,#333d4b)]">
              <Phone className="w-5 h-5" />
            </a>
            <button type="button" onClick={scrollToForm} data-testid="landing-cta-sticky" className="flex-1 h-[52px] rounded-2xl bg-[var(--action-primary)] hover:bg-[var(--action-primary-hover)] text-white text-[16px] font-semibold shadow-[0_8px_24px_rgba(255,143,171,0.3)] transition-colors">
              내 사은품 확인하기
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// 광고비·마진 vs 지원금 비교 그래프. 화면에 들어오면 막대가 아래에서 자라고, 120% 배지가 떠오른다.
export function CompareChart({ word = '지원금' }: { word?: string } = {}) {
  const ref = useRef<HTMLDivElement>(null)
  const [grow, setGrow] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGrow(true); io.disconnect() } }, { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const seg = (h: number, cls: string, label: string, delay: number) => (
    <div className={`${grow ? 'landing-grow' : 'scale-y-0'} w-full rounded-[10px] flex items-center justify-center text-[length:var(--lt-chart,12px)] ${cls}`} style={{ height: h, animationDelay: `${delay}ms` }}>
      <span className={`${grow ? 'landing-fade' : 'opacity-0'}`} style={{ animationDelay: `${delay + 350}ms` }}>{label}</span>
    </div>
  )
  return (
    <div ref={ref} className="mt-[var(--lt-gap,28px)] rounded-[20px] bg-[var(--l-card,#ffffff)] p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)]" data-testid="landing-chart" data-grown={grow ? '1' : '0'}>
      <div className="grid grid-cols-2 gap-5 items-end h-[196px]">
        {/* 다른 곳: 광고비·마진이 위를 차지하고 지원금은 아래 조금 */}
        <div className="flex flex-col justify-end gap-1 h-full">
          {seg(52, 'bg-[var(--l-sub,#f2f4f6)] text-[var(--l-faint,#b0b8c1)]', '광고비', 0)}
          {seg(36, 'bg-[var(--l-sub,#f2f4f6)] text-[var(--l-faint,#b0b8c1)]', '중간 마진', 80)}
          {seg(64, 'bg-[var(--l-line-strong,#d1d6db)] text-[var(--l-text-3,#4e5968)] font-medium', word, 160)}
        </div>
        {/* 혜택연구소: 전부 지원금 + 보상 배지 */}
        <div className="relative flex flex-col justify-end gap-1 h-full">
          {/* 떠다니는 애니메이션이 transform 을 쓰므로 가운데 정렬은 바깥 상자가 맡는다 */}
          <div className="absolute -top-1 inset-x-0 flex justify-center">
            <div className={`${grow ? 'landing-pop landing-float' : 'opacity-0'} relative whitespace-nowrap px-2.5 h-7 rounded-full bg-[var(--l-lead,#191f28)] text-white text-[length:var(--lt-legend,11px)] font-semibold flex items-center gap-1 shadow-md`} style={{ animationDelay: '700ms, 1200ms' }}>
              <span className="text-[var(--action-primary)]">+</span> 차액 × 120%
              <span className="absolute left-1/2 -bottom-1 -translate-x-1/2 w-2 h-2 rotate-45 bg-[var(--l-lead,#191f28)]" />
            </div>
          </div>
          {seg(152, 'bg-gradient-to-t from-[#ff7096] to-[#ff9fb8] text-white font-semibold !text-[13px] shadow-[0_8px_20px_rgba(255,143,171,0.35)]', word, 240)}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-5 text-center text-[length:var(--lt-chart,12px)]">
        <span className="text-[var(--l-muted-2,#8b95a1)]">다른 곳</span>
        <span className="text-[var(--l-text-2,#333d4b)] font-medium">혜택연구소</span>
      </div>
      <div className="mt-4 pt-3 border-t border-[var(--l-sub,#f2f4f6)] flex items-center justify-center gap-x-3.5 gap-y-1 flex-wrap text-[length:var(--lt-legend,11px)] text-[var(--l-muted-2,#8b95a1)]">
        <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-[3px] bg-[var(--l-sub,#f2f4f6)] border border-[var(--l-line,#e5e8eb)]" /> 광고비 · 마진</span>
        <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-[3px] bg-[var(--l-line-strong,#d1d6db)]" /> {word}</span>
        <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 rounded-[3px] bg-[var(--action-primary)]" /> 혜택연구소 {word}</span>
      </div>
    </div>
  )
}

// 통신사별 최대 지원금. 줄마다 "확인하기" 를 누르면 배지가 크게 튀어나오고 색종이가 터진다(토스 포인트 연출).
const CONFETTI = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 2 ? 0.25 : 0)
  const dist = 34 + (i % 4) * 11
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist * 0.8),
    r: (i * 47) % 360,
    delay: (i % 5) * 25,
    color: ['#ff8fab', '#ffd166', '#6fb1ff', '#7ee2b8', '#ff7096', '#c9a7ff'][i % 6],
    shape: i % 3, // 0 원, 1 네모, 2 막대
    size: 5 + (i % 3) * 2,
  }
})
function GiftTable({ carriers }: { carriers: Carrier[] }) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({})
  const [leaving, setLeaving] = useState<Record<number, boolean>>({})
  const allRevealed = carriers.every((_, i) => revealed[i])
  const reveal = (i: number) => {
    if (revealed[i] || leaving[i]) return
    trackEvent('landing_gift_reveal', { carrier: carriers[i]?.name })
    setLeaving((l) => ({ ...l, [i]: true }))
    setTimeout(() => setRevealed((r) => ({ ...r, [i]: true })), 160)
  }

  return (
    <section className="bg-[var(--l-soft,#f9fafb)] px-6 pb-16" data-testid="landing-gifts">
      <div className="flex items-end justify-between gap-3">
        <div>
          <h2 className={T_TITLE}>통신사별 최대 지원금</h2>
          <p className={T_SUB}>눌러서 확인해 보세요.</p>
        </div>
        {!allRevealed && (
          <button type="button" onClick={() => carriers.forEach((_, i) => setTimeout(() => reveal(i), i * 140))} className="shrink-0 text-[13px] font-medium text-[var(--l-muted-2,#8b95a1)] underline underline-offset-2" data-testid="landing-gift-reveal-all">
            전부 보기
          </button>
        )}
      </div>
      <ul className="mt-6 rounded-2xl bg-[var(--l-card,#ffffff)] divide-y divide-[var(--l-sub,#f2f4f6)] shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
        {carriers.map((c, i) => (
          <li key={c.name} className={`relative flex items-center justify-between px-4 h-[56px] first:rounded-t-2xl last:rounded-b-2xl ${revealed[i] ? 'landing-row-flash' : ''}`}>
            <span className="text-[15px] font-medium text-[var(--l-text-2,#333d4b)]">{c.name}</span>
            <span className="relative inline-flex items-center justify-end min-w-[88px] h-9">
              {revealed[i] ? (
                <>
                  {/* 링 + 색종이 */}
                  <i aria-hidden className="landing-ring absolute right-8 top-1/2 -mt-3 w-6 h-6 rounded-full border-2 border-[var(--action-primary)]" />
                  {CONFETTI.map((p, j) => (
                    <i
                      key={j}
                      aria-hidden
                      className="landing-confetti absolute right-8 top-1/2"
                      style={{
                        ['--cx' as string]: `${p.x}px`,
                        ['--cy' as string]: `${p.y}px`,
                        ['--cr' as string]: `${p.r}deg`,
                        animationDelay: `${p.delay}ms`,
                        width: p.shape === 2 ? 3 : p.size,
                        height: p.shape === 2 ? p.size + 4 : p.size,
                        borderRadius: p.shape === 0 ? '50%' : 2,
                        background: p.color,
                      }}
                    />
                  ))}
                  {/* 금액 배지: 크게 튀어나왔다가 제자리 */}
                  <span className="landing-badge relative inline-flex items-baseline gap-1 h-9 px-3 rounded-full bg-[var(--action-primary)] text-white shadow-[0_6px_18px_rgba(255,143,171,0.45)]" data-testid="landing-gift-amount">
                    <span className="text-[15px] font-bold tabular-nums leading-9">{man(c.gift)}</span>
                    {c.voucher > 0 && <span className="text-[13px] font-medium opacity-90">+ 상품권 {man(c.voucher)}</span>}
                  </span>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => reveal(i)}
                  data-testid="landing-gift-reveal"
                  className={`h-8 px-3.5 rounded-full bg-[var(--l-pink-soft,#fff1f5)] text-[13px] font-semibold text-[var(--action-primary)] active:scale-95 transition-transform ${leaving[i] ? 'landing-button-out' : ''}`}
                >
                  확인하기
                </button>
              )}
            </span>
          </li>
        ))}
      </ul>
      <p className={`mt-3 ${T_NOTE}`}>가전렌탈 사은품은 상담 때 알려드려요.</p>
    </section>
  )
}

// 어떤 가전을 렌탈할 수 있는지: 대표 이미지 한 장 → 브랜드 격자 → 품목 두 줄(접기/펼치기)
function RentalCatalog({ catalog }: { catalog: Catalog }) {
  const [open, setOpen] = useState(false)
  const visible = open ? catalog.categories : catalog.categories.slice(0, 8)
  return (
    <section className="px-6 py-16" data-testid="landing-catalog">
      <h2 className={T_TITLE}>어떤 가전을 렌탈할 수 있나요?</h2>
      <p className={T_SUB}>{catalog.productCount}종을 비교해요.</p>
      {/* 대표 이미지 한 장(배경 투명 webp, 1200px). 라이트·다크 모두 그대로 쓴다 */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={LINEUP_IMAGE} alt="정수기, 공기청정기, 안마의자, 비데 등 렌탈 가전" width={1200} height={839} loading="lazy" className="mt-6 w-1/2 h-auto mx-auto" data-testid="landing-lineup" />
      {catalog.brands.length > 0 && (
        <>
          <p className={`mt-8 ${T_LABEL}`}>함께하는 브랜드</p>
          <ul className="mt-2.5 grid grid-cols-4 gap-y-3 rounded-2xl bg-[var(--l-soft,#f9fafb)] px-3 py-4 text-center" data-testid="landing-brands">
            {catalog.brands.map((b) => (
              <li key={b} className="text-[13px] font-medium text-[var(--l-text-3,#4e5968)]">{b}</li>
            ))}
          </ul>
        </>
      )}
      {catalog.categories.length > 0 && (
        <>
          <p className={`mt-8 ${T_LABEL}`}>이런 품목을 상담할 수 있어요</p>
          <ul className="mt-2.5 grid grid-cols-2 gap-y-2.5 gap-x-4" data-testid="landing-categories">
            {visible.map((c) => (
              <li key={c.slug}>
                <Link href={`/electronics/${c.slug}`} className="inline-flex items-center gap-1.5 py-0.5 text-[15px] text-[var(--l-text-3,#4e5968)] hover:text-[var(--action-primary)]" data-testid="landing-category-link">
                  <span className="w-1 h-1 rounded-full bg-[var(--l-faint,#b0b8c1)]" /> {c.name}
                </Link>
              </li>
            ))}
          </ul>
          {catalog.categories.length > 8 && (
            <button type="button" onClick={() => setOpen((v) => !v)} className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--action-primary)]" data-testid="landing-categories-toggle">
              {open ? '접기' : '전체 품목 보기'} <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
          )}
        </>
      )}
    </section>
  )
}

