import { unstable_cache } from 'next/cache'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// 공개 콘텐츠(/guide) 데이터 접근 레이어. 글은 콘솔의 "콘텐츠"(guides 테이블)에서 쓴다.
// guides 는 RLS 로 막혀 있어 서버에서만 읽고, 공개(is_published)된 글만 내보낸다.

export const GUIDE_CACHE_TAG = 'guides'

/** /contents 의 meta description. RSS 채널 설명도 같은 문장을 쓴다 */
export const CONTENTS_DESCRIPTION = '약정, 위약금, 사은품, 이사 이전까지. 인터넷과 가전렌탈을 가입하기 전에 알아두면 좋은 내용을 정리했어요.'
/** RSS 피드 주소. 목록·글 페이지 head 의 alternate 링크와 피드 자신이 함께 쓴다 */
export const RSS_PATH = '/rss.xml'

export type GuideCategory = { id: string; name: string; slug: string }
export type GuideSummary = {
  slug: string
  title: string
  description: string
  category: GuideCategory | null
  publishedAt: string
  updatedAt: string
  /** 커버 이미지. 없으면 본문 첫 이미지 */
  image: string | null
  /** 커버로 따로 올린 이미지가 있는지(본문 위에 크게 보여줄지 정한다) */
  hasCover: boolean
}
export type GuideHeading = { id: string; text: string; level: 2 | 3 }
export type GuidePost = GuideSummary & { content: string; headings: GuideHeading[] }

type Row = {
  slug: string
  title: string
  description: string | null
  content: string
  cover_url: string | null
  published_at: string | null
  created_at: string
  updated_at: string
  category: GuideCategory | GuideCategory[] | null
}

const COLUMNS = 'slug, title, description, content, cover_url, published_at, created_at, updated_at, category:guide_categories(id, name, slug)'

/** 본문 HTML 에서 글자만 뽑는다(요약문이 비었을 때 대신 쓴다) */
export function plainText(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function firstImage(html: string): string | null {
  const m = html.match(/<img[^>]+src=["']([^"']+)["']/i)
  return m ? m[1] : null
}

// 본문 소제목(h1~h3)에 id 를 달고 목차를 뽑는다. 편집기의 h1 은 본문에서 h2 로 내린다(페이지 h1 은 글 제목 하나).
function withHeadings(html: string): { content: string; headings: GuideHeading[] } {
  const headings: GuideHeading[] = []
  const content = html.replace(/<h([1-3])([^>]*)>([\s\S]*?)<\/h\1>/gi, (_m, lv: string, attrs: string, inner: string) => {
    const text = plainText(inner)
    const level = lv === '3' ? 3 : 2
    if (!text) return `<h${level}${attrs}>${inner}</h${level}>`
    const id = `s-${headings.length + 1}`
    headings.push({ id, text, level })
    return `<h${level}${attrs.replace(/\sid=("[^"]*"|'[^']*')/i, '')} id="${id}">${inner}</h${level}>`
  })
  return { content, headings }
}

function toPost(r: Row): GuidePost {
  const text = r.description?.trim() || plainText(r.content).slice(0, 110)
  return {
    slug: r.slug,
    title: r.title,
    description: text,
    category: Array.isArray(r.category) ? r.category[0] ?? null : r.category,
    publishedAt: r.published_at ?? r.created_at,
    updatedAt: r.updated_at,
    image: r.cover_url || firstImage(r.content),
    hasCover: !!r.cover_url,
    ...withHeadings(r.content),
  }
}

// 로컬에서 비공개 초안까지 화면으로 확인할 때만 쓴다: GUIDE_PREVIEW_DRAFTS=1 npm run dev (운영 빌드에서는 무시된다)
const PREVIEW_DRAFTS = process.env.NODE_ENV !== 'production' && process.env.GUIDE_PREVIEW_DRAFTS === '1'

// 공개 글 조회 전용 클라이언트. 공용 관리자 클라이언트는 fetch 를 no-store 로 고정하는데,
// 정적으로 만들어지는 페이지(/contents, sitemap)에서는 그 fetch 가 "Dynamic server usage" 오류를 낸다.
// 여기서는 Next 기본 fetch 를 쓰고, 갱신은 바깥의 unstable_cache(태그 guides)가 맡는다.
let reader: SupabaseClient | null = null
function getReader(): SupabaseClient {
  if (!reader) {
    reader = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  }
  return reader
}

async function fetchPosts(includeDrafts: boolean): Promise<GuidePost[]> {
    let q = getReader().from('guides').select(COLUMNS)
    if (!includeDrafts) q = q.eq('is_published', true)
    const { data, error } = await q
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
    // 실패를 빈 목록으로 돌려주면 그 빈 목록이 캐시에 남는다. 던져서 캐시에 넣지 않는다.
    if (error) throw new Error(error.message)
    return ((data ?? []) as unknown as Row[]).map(toPost)
}

const loadCached = unstable_cache(() => fetchPosts(false), ['guides-published'], { revalidate: 3600, tags: [GUIDE_CACHE_TAG] })
const loadPublished = async (): Promise<GuidePost[]> => {
  try {
    return await (PREVIEW_DRAFTS ? fetchPosts(true) : loadCached())
  } catch (e) {
    console.error('[guideApi] load failed:', e instanceof Error ? e.message : e)
    return []
  }
}

/** 공개된 글 목록(최신순). 목록에는 본문을 싣지 않는다 */
export async function getGuides(): Promise<GuideSummary[]> {
  return (await loadPublished()).map(({ content: _content, headings: _headings, ...rest }) => rest)
}

export async function getGuide(slug: string): Promise<GuidePost | null> {
  return (await loadPublished()).find((g) => g.slug === slug) ?? null
}

/** 공개된 글 전체(본문 포함, 최신순). RSS 피드가 쓴다 */
export async function getGuidePosts(limit = 50): Promise<GuidePost[]> {
  return (await loadPublished()).slice(0, limit)
}
