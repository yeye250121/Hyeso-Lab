'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { GuideSummary } from '@/lib/guideApi'

// 목록 맨 위 대표 글. 최신 글 몇 편을 화살표로 넘겨 본다. 왼쪽에 제목·요약, 오른쪽에 커버 이미지.
// 커버가 없는 글은 글자만으로 보여준다.
export default function FeaturedPosts({ posts }: { posts: GuideSummary[] }) {
  const [i, setI] = useState(0)
  const post = posts[i]
  if (!post) return null
  const move = (d: number) => setI((v) => (v + d + posts.length) % posts.length)

  return (
    <section className="flex flex-col gap-7 lg:flex-row lg:items-center lg:gap-12" data-testid="guide-featured" aria-label="대표 글">
      <div className="min-w-0 flex-1 lg:py-4">
        <Link href={`/contents/${post.slug}`} className="group block" key={post.slug}>
          <h2 className="animate-[fadeIn_.25s_ease-out] line-clamp-3 text-[22px] font-bold leading-[1.4] text-[#191f28] break-keep lg:line-clamp-2 lg:text-[36px] lg:leading-[1.36] lg:group-hover:text-[#e8527d]">
            {post.title}
          </h2>
          <p className="mt-3 line-clamp-2 animate-[fadeIn_.25s_ease-out] text-[16px] leading-[1.65] lg:mt-4 text-[#6b7684] break-keep lg:text-[17px]">{post.description}</p>
        </Link>
        {posts.length > 1 && (
          <div className="mt-7 flex items-center gap-3 lg:mt-10">
            <button type="button" onClick={() => move(-1)} aria-label="이전 글" data-testid="guide-featured-prev" className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f2f4f6] text-[#4e5968] transition-colors hover:bg-[#e5e8eb]">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => move(1)} aria-label="다음 글" data-testid="guide-featured-next" className="flex h-12 w-12 items-center justify-center rounded-full bg-[#f2f4f6] text-[#4e5968] transition-colors hover:bg-[#e5e8eb]">
              <ChevronRight className="h-5 w-5" />
            </button>
            <span className="ml-1 text-[14px] tabular-nums text-[#8b95a1]">
              {i + 1} / {posts.length}
            </span>
          </div>
        )}
      </div>
      {post.image && (
        <Link href={`/contents/${post.slug}`} className="order-first block lg:order-none lg:w-[52%] lg:shrink-0" tabIndex={-1} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={post.slug} src={post.image} alt="" className="aspect-[16/9] w-full animate-[fadeIn_.25s_ease-out] rounded-3xl bg-[#f2f4f6] object-cover" />
        </Link>
      )}
    </section>
  )
}
