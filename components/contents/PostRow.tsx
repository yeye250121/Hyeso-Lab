import Link from 'next/link'
import type { GuideSummary } from '@/lib/guideApi'

export const formatDate = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + 9 * 3600 * 1000) // 한국 시간 기준 날짜
  return `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.`
}

// 글 목록 한 줄. 목록 페이지와 본문 아래 "다른 글"이 함께 쓴다.
export default function PostRow({ post }: { post: GuideSummary }) {
  return (
    <li className="border-b border-[#e5e8eb]">
      <Link href={`/contents/${post.slug}`} className="group flex items-start gap-5 py-7" data-testid="guide-row">
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-[#8b95a1]">
            {post.category && <span className="font-semibold text-[#ff6b92]">{post.category.name}</span>}
            {post.category && <span className="mx-1.5">·</span>}
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
          </p>
          <h2 className="mt-1.5 text-[18px] lg:text-[20px] font-bold leading-snug text-[#191f28] break-keep group-hover:underline underline-offset-4">
            {post.title}
          </h2>
          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-[#6b7684] break-keep">{post.description}</p>
        </div>
        {post.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image} alt="" loading="lazy" className="h-[84px] w-[84px] lg:h-[104px] lg:w-[148px] shrink-0 rounded-xl object-cover bg-[#f2f4f6]" />
        )}
      </Link>
    </li>
  )
}
