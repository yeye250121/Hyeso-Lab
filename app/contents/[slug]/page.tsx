import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import JsonLd from '@/components/shared/JsonLd'
import { getGuide, getGuides } from '@/lib/guideApi'
import { absUrl, breadcrumbLd, pageMeta, SITE_NAME } from '@/lib/seo'
import PostRow, { formatDate } from '@/components/contents/PostRow'

// 블로그 글 본문. 본문 HTML 은 콘솔 편집기(TipTap)가 만든 것을 그대로 쓴다(운영진만 작성).
type Props = { params: { slug: string } }

export async function generateMetadata({ params }: Props) {
  const post = await getGuide(decodeURIComponent(params.slug))
  if (!post) return { title: '글을 찾을 수 없어요', robots: { index: false } }
  const meta = pageMeta({ title: post.title, description: post.description, path: `/contents/${post.slug}`, image: post.image })
  return {
    ...meta,
    openGraph: { ...meta.openGraph, type: 'article', publishedTime: post.publishedAt, modifiedTime: post.updatedAt },
  }
}

// 글 끝에서 바로 이어갈 곳. 분류 이름에 따라 맞는 탭을 앞에 둔다.
const NEXT_STEPS = [
  { key: 'internet', href: '/internet', title: '인터넷 요금제 비교하기', sub: '통신사별 요금과 사은품을 같은 조건으로' },
  { key: 'electronics', href: '/electronics', title: '가전렌탈 상품 보기', sub: '브랜드별 월 렌탈료 한눈에' },
]

export default async function GuidePostPage({ params }: Props) {
  const slug = decodeURIComponent(params.slug)
  const [post, all] = await Promise.all([getGuide(slug), getGuides()])
  if (!post) notFound()

  const others = all.filter((p) => p.slug !== post.slug)
  const related = [...others.filter((p) => p.category?.slug === post.category?.slug), ...others.filter((p) => p.category?.slug !== post.category?.slug)].slice(0, 3)
  const rentalFirst = /렌탈|가전|정수기/.test(post.category?.name ?? '')
  const steps = rentalFirst ? [...NEXT_STEPS].reverse() : NEXT_STEPS

  const articleLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    mainEntityOfPage: absUrl(`/contents/${post.slug}`),
    ...(post.image ? { image: [post.image] } : {}),
    author: { '@type': 'Organization', name: SITE_NAME, url: absUrl('/') },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: absUrl('/') },
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <JsonLd data={[articleLd, breadcrumbLd([{ name: '콘텐츠', path: '/contents' }, { name: post.title, path: `/contents/${post.slug}` }])]} />
      <main className="flex-1 w-full max-w-[720px] mx-auto px-6 pt-10 pb-24 lg:pt-14">
        <article data-testid="guide-post">
          <p className="text-[14px] text-[#8b95a1]">
            <Link href="/contents" className="hover:text-[#333d4b]">콘텐츠</Link>
            {post.category && (
              <>
                <span className="mx-1.5">/</span>
                <Link href={`/contents?category=${encodeURIComponent(post.category.slug)}`} className="font-semibold text-[#ff6b92] hover:underline">
                  {post.category.name}
                </Link>
              </>
            )}
          </p>
          <h1 className="mt-3 text-[26px] lg:text-[34px] font-bold leading-[1.35] text-[#191f28] break-keep">{post.title}</h1>
          <p className="mt-4 border-b border-[#e5e8eb] pb-7 text-[14px] text-[#8b95a1]">
            <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
            {formatDate(post.updatedAt) !== formatDate(post.publishedAt) && <span> · {formatDate(post.updatedAt)} 수정</span>}
          </p>
          <div className="guide-post mt-9" dangerouslySetInnerHTML={{ __html: post.content }} />
        </article>

        <section className="mt-16 border-t border-[#e5e8eb] pt-8" aria-label="다음으로">
          <ul className="divide-y divide-[#e5e8eb] border-b border-[#e5e8eb]">
            {steps.map((s) => (
              <li key={s.key}>
                <Link href={s.href} className="group flex items-center justify-between gap-4 py-5" data-testid={`guide-next-${s.key}`}>
                  <span>
                    <span className="block text-[17px] font-bold text-[#191f28] group-hover:underline underline-offset-4">{s.title}</span>
                    <span className="mt-0.5 block text-[14px] text-[#6b7684]">{s.sub}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-[#8b95a1]" />
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/apply"
            className="mt-6 flex h-[54px] w-full items-center justify-center rounded-2xl bg-[#ff8fab] text-[16px] font-bold text-white transition-colors hover:bg-[#ff7a9c]"
          >
            상담으로 물어보기
          </Link>
        </section>

        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-bold text-[#333d4b]">다른 글</h2>
            <ul className="mt-3 border-t border-[#e5e8eb]">
              {related.map((p) => (
                <PostRow key={p.slug} post={p} />
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
