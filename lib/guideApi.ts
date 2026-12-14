import { unstable_cache } from 'next/cache'
import { getSupabaseAdmin } from './supabase-admin'

// 공개 블로그(/guide) 데이터 접근 레이어. 글은 콘솔의 "블로그 글"(guides 테이블)에서 쓴다.
// guides 는 RLS 로 막혀 있어 서버에서만 읽고, 공개(is_published)된 글만 내보낸다.

export const GUIDE_CACHE_TAG = 'guides'

export type GuideCategory = { id: string; name: string; slug: string }
export type GuideSummary = {
  slug: string
  title: string
  description: string
  category: GuideCategory | null
  publishedAt: string
  updatedAt: string
  image: string | null
}
export type GuidePost = GuideSummary & { content: string }

type Row = {
  slug: string
  title: string
  description: string | null
  content: string
  published_at: string | null
  created_at: string
  updated_at: string
  category: GuideCategory | GuideCategory[] | null
}

const COLUMNS = 'slug, title, description, content, published_at, created_at, updated_at, category:guide_categories(id, name, slug)'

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

function toPost(r: Row): GuidePost {
  const text = r.description?.trim() || plainText(r.content).slice(0, 110)
  return {
    slug: r.slug,
    title: r.title,
    description: text,
    category: Array.isArray(r.category) ? r.category[0] ?? null : r.category,
    publishedAt: r.published_at ?? r.created_at,
    updatedAt: r.updated_at,
    image: firstImage(r.content),
    content: r.content,
  }
}

const loadPublished = unstable_cache(
  async (): Promise<GuidePost[]> => {
    const { data, error } = await getSupabaseAdmin()
      .from('guides')
      .select(COLUMNS)
      .eq('is_published', true)
      .order('published_at', { ascending: false, nullsFirst: false })
      .order('created_at', { ascending: false })
    if (error) {
      console.error('[guideApi] load failed:', error.message)
      return []
    }
    return ((data ?? []) as unknown as Row[]).map(toPost)
  },
  ['guides-published'],
  { revalidate: 3600, tags: [GUIDE_CACHE_TAG] }
)

/** 공개된 글 목록(최신순). 목록에는 본문을 싣지 않는다 */
export async function getGuides(): Promise<GuideSummary[]> {
  return (await loadPublished()).map(({ content: _content, ...rest }) => rest)
}

export async function getGuide(slug: string): Promise<GuidePost | null> {
  return (await loadPublished()).find((g) => g.slug === slug) ?? null
}
