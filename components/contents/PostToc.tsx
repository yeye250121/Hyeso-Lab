'use client'

import { useEffect, useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { GuideHeading } from '@/lib/guideApi'

// 글 목차. 데스크톱은 본문 오른쪽에 붙어 따라오고 지금 읽는 소제목을 표시한다. 모바일은 글 위에 접힌 상자로 둔다.
export default function PostToc({ headings, variant }: { headings: GuideHeading[]; variant: 'side' | 'inline' }) {
  const [active, setActive] = useState(headings[0]?.id ?? '')
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (variant !== 'side') return
    const onScroll = () => {
      // 화면 위쪽 선(120px)을 지난 마지막 소제목이 지금 읽는 곳
      let cur = headings[0]?.id ?? ''
      for (const h of headings) {
        const el = document.getElementById(h.id)
        if (el && el.getBoundingClientRect().top <= 120) cur = h.id
      }
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [headings, variant])

  if (headings.length < 2) return null

  const list = (
    <ul className={variant === 'side' ? 'border-l border-[#e5e8eb]' : 'mt-3 space-y-0.5'}>
      {headings.map((h) => {
        const on = variant === 'side' && active === h.id
        return (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={() => setOpen(false)}
              aria-current={on ? 'location' : undefined}
              className={
                variant === 'side'
                  ? `-ml-px block border-l-2 py-1.5 text-[13px] leading-snug break-keep transition-colors ${h.level === 3 ? 'pl-6' : 'pl-3.5'} ${
                      on ? 'border-[#ff8fab] font-semibold text-[#191f28]' : 'border-transparent text-[#8b95a1] hover:text-[#333d4b]'
                    }`
                  : `block py-1.5 text-[15px] leading-snug text-[#4e5968] break-keep ${h.level === 3 ? 'pl-4' : ''}`
              }
            >
              {h.text}
            </a>
          </li>
        )
      })}
    </ul>
  )

  if (variant === 'side') {
    return (
      <nav aria-label="목차" data-testid="guide-toc" className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto">
        <p className="mb-3 text-[13px] font-bold text-[#333d4b]">목차</p>
        {list}
      </nav>
    )
  }
  return (
    <nav aria-label="목차" data-testid="guide-toc-inline" className="rounded-2xl bg-[#f2f4f6] px-5 py-4">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between text-[15px] font-bold text-[#333d4b]">
        목차
        <ChevronDown className={`h-5 w-5 text-[#8b95a1] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && list}
    </nav>
  )
}
