import Link from 'next/link'
import type { GuideSummary } from '@/lib/guideApi'

const kst = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3600 * 1000) // 한국 시간 기준 날짜

/** 2026년 12월 22일 */
export const formatDate = (iso: string) => {
  const d = kst(iso)
  return `${d.getUTCFullYear()}년 ${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일`
}

/** 분류(분홍)와 날짜(회색) 칩 */
export function PostChips({ post }: { post: GuideSummary }) {
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-[13px] font-semibold">
      {post.category && <span className="rounded-md bg-[#fff0f4] px-2 py-1 text-[#e8527d]">{post.category.name}</span>}
      <time dateTime={post.publishedAt} className="rounded-md bg-[#f2f4f6] px-2 py-1 font-medium text-[#6b7684]">
        {formatDate(post.publishedAt)}
      </time>
    </p>
  )
}

// 글 목록 한 줄. 선 없이 여백으로 나눈다. 이미지가 있으면 데스크톱은 오른쪽, 모바일은 위에 붙는다.
export default function PostRow({ post }: { post: GuideSummary }) {
  return (
    <li>
      <Link href={`/contents/${post.slug}`} className="group flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8" data-testid="guide-row">
        {post.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={post.image}
            alt=""
            loading="lazy"
            className="aspect-[16/9] w-full rounded-2xl bg-[#f2f4f6] object-cover sm:order-2 sm:w-[228px] sm:shrink-0"
          />
        )}
        <div className="min-w-0 flex-1">
          <PostChips post={post} />
          <h3 className="mt-3 text-[19px] font-bold leading-[1.45] text-[#191f28] break-keep group-hover:text-[#e8527d] lg:text-[21px]">{post.title}</h3>
          <p className="mt-2 line-clamp-2 text-[15px] leading-[1.6] text-[#6b7684] break-keep lg:text-[16px]">{post.description}</p>
        </div>
      </Link>
    </li>
  )
}
