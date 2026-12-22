import { CONTENTS_DESCRIPTION, getGuidePosts, RSS_PATH } from '@/lib/guideApi'
import { SITE_URL } from '@/lib/site'

// 콘텐츠 RSS 2.0 피드(네이버 서치어드바이저 제출용). 공개된 글만 최신순으로 최대 50개.
// 글 목록은 lib/guideApi 의 캐시(태그 guides)를 쓰므로, 콘솔에서 글을 발행·수정하면 재배포 없이 바뀐다.
// 혹시 무효화가 빠져도 한 시간 안에는 새로 만든다.
export const revalidate = 3600

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, ']]]]><![CDATA[>')}]]>`

// 본문 안의 이미지·링크 주소를 절대 주소로 바꾼다(/path, //host/path, 상대 경로). #목차 링크는 글 주소를 앞에 붙인다.
function absolutize(html: string, pageUrl: string) {
  return html.replace(/\s(src|href|poster)=(["'])(.*?)\2/gi, (m, attr: string, q: string, url: string) => {
    if (!url || /^(?:[a-z][a-z0-9+.-]*:)/i.test(url)) return m // http:, https:, mailto:, tel:, data: 등은 그대로
    let abs: string
    try {
      abs = new URL(url, pageUrl).toString()
    } catch {
      return m
    }
    return ` ${attr}=${q}${abs}${q}`
  })
}

export async function GET() {
  const posts = await getGuidePosts(50)
  const self = `${SITE_URL}${RSS_PATH}`
  const latest = posts.reduce((t, p) => Math.max(t, new Date(p.updatedAt).getTime(), new Date(p.publishedAt).getTime()), 0)

  const items = posts
    .map((p) => {
      const url = `${SITE_URL}/contents/${p.slug}` // 글 페이지의 canonical 과 같은 주소
      return [
        '    <item>',
        `      <title>${esc(p.title)}</title>`,
        `      <link>${esc(url)}</link>`,
        `      <guid isPermaLink="true">${esc(url)}</guid>`,
        `      <pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate>`,
        p.category ? `      <category>${esc(p.category.name)}</category>` : '',
        `      <description>${esc(p.description)}</description>`,
        `      <content:encoded>${cdata(absolutize(p.content, url))}</content:encoded>`,
        '    </item>',
      ]
        .filter(Boolean)
        .join('\n')
    })
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>혜택연구소 콘텐츠</title>
    <link>${SITE_URL}/contents</link>
    <description>${esc(CONTENTS_DESCRIPTION)}</description>
    <language>ko</language>
    <atom:link href="${self}" rel="self" type="application/rss+xml" />${latest ? `\n    <lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>` : ''}
${items}
  </channel>
</rss>
`
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } })
}
