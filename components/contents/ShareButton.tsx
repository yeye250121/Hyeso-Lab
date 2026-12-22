'use client'

import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'

// 글 공유. 휴대폰은 공유 시트, 그 외에는 주소를 복사한다.
export default function ShareButton({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)

  const share = async () => {
    const url = window.location.href.split('#')[0]
    if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
      try {
        await navigator.share({ title, url })
      } catch {
        // 공유를 취소한 경우
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('주소를 복사해 주세요', url)
    }
  }

  return (
    <button type="button" onClick={share} data-testid="guide-share" className="inline-flex items-center gap-2 text-[15px] font-medium text-[#4e5968] hover:text-[#191f28]">
      {copied ? <Check className="h-5 w-5 text-[#e8527d]" /> : <Link2 className="h-5 w-5 text-[#8b95a1]" />}
      {copied ? '주소를 복사했어요' : '공유하기'}
    </button>
  )
}
