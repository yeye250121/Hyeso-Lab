import Link from 'next/link'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import JsonLd from '@/components/shared/JsonLd'
import PostRow from '@/components/contents/PostRow'
import FeaturedPosts from '@/components/contents/FeaturedPosts'
import { getGuides } from '@/lib/guideApi'
import { breadcrumbLd, pageMeta } from '@/lib/seo'

// 콘텐츠 목록. 글은 콘솔의 "콘텐츠"에서 쓰고, 공개로 바꾸면 여기에 뜬다.
// 분류(?category=)는 같은 목록을 걸러 보여주는 것이라 대표 주소는 /contents 하나다.
export async function generateMetadata() {
  const posts = await getGuides()
  return {
    ...pageMeta({
      title: '인터넷·가전렌탈 콘텐츠',
      description: '약정, 위약금, 사은품, 이사 이전까지. 인터넷과 가전렌탈을 가입하기 전에 알아두면 좋은 내용을 정리했어요.',
      path: '/contents',
    }),
    // 글이 하나도 없을 때는 빈 페이지가 색인되지 않게 한다
    ...(posts.length === 0 ? { robots: { index: false } } : {}),
  }
}

const FEATURED_COUNT = 3

export default async function GuideListPage({ searchParams }: { searchParams?: { category?: string } }) {
  const posts = await getGuides()
  const categories = Array.from(new Map(posts.filter((p) => p.category).map((p) => [p.category!.slug, p.category!])).values())
  const active = categories.find((c) => c.slug === searchParams?.category)?.slug ?? null
  const shown = active ? posts.filter((p) => p.category?.slug === active) : posts

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <JsonLd data={breadcrumbLd([{ name: '콘텐츠', path: '/contents' }])} />
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pt-8 pb-28 lg:pt-12" data-testid="guide-list">
        <h1 className="sr-only">혜소 콘텐츠: 인터넷·가전렌탈 가입 전에 알아두면 좋은 것들</h1>

        {posts.length === 0 ? (
          <p className="py-24 text-[17px] text-[#6b7684]">첫 글을 준비하고 있어요.</p>
        ) : (
          <>
            {/* 대표 글은 분류로 거르지 않은 첫 화면에만 둔다 */}
            {!active && <FeaturedPosts posts={posts.slice(0, FEATURED_COUNT)} />}

            <section className={active ? '' : 'mt-20 lg:mt-28'}>
              <h2 className="text-[24px] font-bold text-[#333d4b] lg:text-[32px]">{active ? categories.find((c) => c.slug === active)!.name : '전체 글'}</h2>

              {categories.length > 1 && (
                <nav className="mt-6 flex flex-wrap gap-2" aria-label="분류">
                  <Chip href="/contents" active={!active} label="전체" />
                  {categories.map((c) => (
                    <Chip key={c.slug} href={`/contents?category=${encodeURIComponent(c.slug)}`} active={active === c.slug} label={c.name} />
                  ))}
                </nav>
              )}

              <ul className="mt-10 max-w-[760px] space-y-14 lg:mt-12 lg:space-y-16">
                {shown.map((p) => (
                  <PostRow key={p.slug} post={p} />
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}

function Chip({ href, active, label }: { href: string; active: boolean; label: string }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`inline-flex h-9 items-center rounded-full px-4 text-[14px] font-medium transition-colors ${
        active ? 'bg-[#191f28] text-white' : 'bg-[#f2f4f6] text-[#4e5968] hover:bg-[#e5e8eb]'
      }`}
    >
      {label}
    </Link>
  )
}
