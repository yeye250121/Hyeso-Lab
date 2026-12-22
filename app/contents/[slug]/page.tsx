import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import JsonLd from '@/components/shared/JsonLd'
import { getGuide, getGuides, RSS_PATH } from '@/lib/guideApi'
import { absUrl, breadcrumbLd, pageMeta, SITE_NAME } from '@/lib/seo'
import PostRow, { formatDate } from '@/components/contents/PostRow'
import PostToc from '@/components/contents/PostToc'
import ShareButton from '@/components/contents/ShareButton'

// 블로그 글 본문. 본문 HTML 은 콘솔 편집기(TipTap)가 만든 것을 그대로 쓴다(운영진만 작성).
type Props = { params: { slug: string } }

export async function generateMetadata({ params }: Props) {
  const post = await getGuide(decodeURIComponent(params.slug))
  if (!post) return { title: '글을 찾을 수 없어요', robots: { index: false } }
  const meta = pageMeta({ title: post.title, description: post.description, path: `/contents/${post.slug}`, image: post.image })
  return {
    ...meta,
    alternates: { ...meta.alternates, types: { 'application/rss+xml': [{ url: RSS_PATH, title: '혜택연구소 콘텐츠' }] } },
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
    author: { '@type': 'Organization', name: '혜소', url: absUrl('/') },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: absUrl('/') },
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <JsonLd data={[articleLd, breadcrumbLd([{ name: '콘텐츠', path: '/contents' }, { name: post.title, path: `/contents/${post.slug}` }])]} />
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pt-8 pb-28 lg:pt-12">
        {/* 본문은 700px 한 단을 가운데에 둔다. 넓은 화면에서는 오른쪽 여백에 목차가 따라온다 */}
        <div className="xl:grid xl:grid-cols-[minmax(0,1fr)_700px_minmax(0,1fr)] xl:gap-x-8">
          <div className="hidden xl:block" aria-hidden />
          <div className="mx-auto min-w-0 max-w-[700px] xl:mx-0 xl:max-w-none">
            <article data-testid="guide-post">
              {post.hasCover && post.image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={post.image} alt="" className="mb-9 aspect-[16/9] w-full rounded-3xl bg-[#f2f4f6] object-cover lg:mb-11" />
              )}
              {post.category && (
                <Link href={`/contents?category=${encodeURIComponent(post.category.slug)}`} className="inline-block rounded-md bg-[#fff0f4] px-2 py-1 text-[13px] font-semibold text-[#e8527d] hover:bg-[#ffe3eb]">
                  {post.category.name}
                </Link>
              )}
              <h1 className="mt-4 text-[30px] font-bold leading-[1.35] text-[#333d4b] break-keep lg:text-[48px] lg:leading-[1.25]">{post.title}</h1>
              <p className="mt-7 text-[16px] font-semibold text-[#4e5968] lg:mt-9">혜소</p>
              <p className="mt-0.5 text-[14px] text-[#8b95a1]">
                <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                {formatDate(post.updatedAt) !== formatDate(post.publishedAt) && <span> · {formatDate(post.updatedAt)} 수정</span>}
              </p>

              <div className="mt-8 xl:hidden">
                <PostToc headings={post.headings} variant="inline" />
              </div>

              <div className="guide-post mt-10 lg:mt-14" dangerouslySetInnerHTML={{ __html: post.content }} />
            </article>

            <div className="mt-14 border-b border-[#e5e8eb] pb-8">
              <ShareButton title={post.title} />
            </div>

            <section className="mt-10" aria-label="다음으로">
              <ul className="space-y-3">
                {steps.map((s) => (
                  <li key={s.key}>
                    <Link href={s.href} className="group flex items-center justify-between gap-4 rounded-2xl bg-[#f2f4f6] px-6 py-5 transition-colors hover:bg-[#eceef1]" data-testid={`guide-next-${s.key}`}>
                      <span>
                        <span className="block text-[17px] font-bold text-[#191f28]">{s.title}</span>
                        <span className="mt-0.5 block text-[14px] text-[#6b7684]">{s.sub}</span>
                      </span>
                      <ChevronRight className="h-5 w-5 shrink-0 text-[#8b95a1]" />
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/apply"
                className="mt-4 flex h-[56px] w-full items-center justify-center rounded-2xl bg-[#ff8fab] text-[16px] font-bold text-white transition-colors hover:bg-[#ff7a9c]"
              >
                상담으로 물어보기
              </Link>
            </section>

            {related.length > 0 && (
              <section className="mt-20">
                <h2 className="text-[22px] font-bold text-[#333d4b] lg:text-[26px]">다른 글</h2>
                <ul className="mt-9 space-y-12">
                  {related.map((p) => (
                    <PostRow key={p.slug} post={p} />
                  ))}
                </ul>
              </section>
            )}
          </div>

          <aside className="hidden xl:block">
            <PostToc headings={post.headings} variant="side" />
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  )
}
