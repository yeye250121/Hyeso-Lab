'use client'

import { useRef } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import Reveal from './Reveal'

// 4.3 어떻게 가능한가 — 스크롤에 연동해 '광고비·마진'이 줄고 '사은품'이 커지는 비교 막대.
export default function HowPossible() {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'center 45%'] })
  const p = reduce ? { get: () => 1 } : scrollYProgress
  // 높이(height)를 스크롤마다 바꾸면 매 프레임 레이아웃이 다시 계산돼 모바일(특히 iOS)에서 스크롤이 튄다.
  // 크기는 고정하고 clip-path·opacity 로만 줄이고 늘린다(레이아웃 변화 0).
  const adClip = useTransform(scrollYProgress, [0, 1], reduce ? ['inset(100% 0 0 0 round 12px)', 'inset(100% 0 0 0 round 12px)'] : ['inset(0% 0 0 0 round 12px)', 'inset(100% 0 0 0 round 12px)'])
  const marginClip = useTransform(scrollYProgress, [0, 1], reduce ? ['inset(100% 0 0 0 round 12px)', 'inset(100% 0 0 0 round 12px)'] : ['inset(0% 0 0 0 round 12px)', 'inset(100% 0 0 0 round 12px)'])
  const fade = useTransform(scrollYProgress, [0, 0.9], reduce ? [0, 0] : [1, 0])
  const oursClip = useTransform(scrollYProgress, [0, 1], reduce ? ['inset(0% 0 0 0 round 12px)', 'inset(0% 0 0 0 round 12px)'] : [`inset(${((232 - 80) / 232) * 100}% 0 0 0 round 12px)`, 'inset(0% 0 0 0 round 12px)'])
  void p
  return (
    <section className="bg-[#191f28] text-white mt-24 lg:mt-40">
      <div className="max-w-[960px] mx-auto px-5 lg:px-8 py-24 lg:py-40 grid lg:grid-cols-[1fr_440px] gap-12 lg:gap-12 items-center">
        <Reveal>
          <p className="text-[12px] font-medium text-[#ff9fb8]">어떻게 가능할까요?</p>
          <h2 className="mt-3 text-[22px] lg:text-[32px] font-semibold tracking-[-0.02em] leading-[1.3] break-keep">광고 모델을 쓰지 않아요</h2>
          <p className="mt-5 text-[15px] lg:text-[16px] leading-relaxed text-white/70 max-w-[40ch] break-keep">광고에 쓸 돈을 전부 고객에게 돌려드려요. 월 요금은 어디서 가입해도 같아요. 다른 건 사은품뿐이에요.</p>
          <p className="mt-6 pt-6 border-t border-white/10 text-[13px] lg:text-[14px] leading-relaxed text-white/55 max-w-[40ch] break-keep" data-testid="brand-note">{"혜소는 '혜택연구소'의 줄임말이에요. 놓치고 있던 인터넷·렌탈 혜택을 대신 찾아드려요."}</p>
        </Reveal>
        <div ref={ref} className="rounded-[24px] bg-white/[0.06] ring-1 ring-white/10 p-6 lg:p-8">
          <div className="grid grid-cols-2 gap-8 items-end h-[280px]">
            <div className="flex flex-col justify-end gap-1.5 h-full">
              <motion.div style={{ clipPath: adClip, opacity: fade }} className="h-[96px] rounded-xl bg-white/10 flex items-center justify-center text-[12px] text-white/90">광고비</motion.div>
              <motion.div style={{ clipPath: marginClip, opacity: fade }} className="h-[56px] rounded-xl bg-white/10 flex items-center justify-center text-[12px] text-white/90">중간 마진</motion.div>
              <div className="h-[80px] rounded-xl bg-white/25 flex items-center justify-center text-[13px] font-medium">사은품</div>
            </div>
            <div className="flex flex-col justify-end h-full">
              <motion.div style={{ clipPath: oursClip }} className="h-[232px] rounded-xl bg-[#ff8fab] text-[#191f28] flex items-end justify-center pb-7 text-[14px] font-semibold">사은품</motion.div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-8 text-center text-[13px]"><span className="text-white/75">다른 곳</span><span className="font-semibold">혜택연구소</span></div>
        </div>
      </div>
    </section>
  )
}
