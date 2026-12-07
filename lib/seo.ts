import type { Metadata } from 'next'
import { SITE_URL } from '@/lib/site'

// 검색 노출용 공통 값. 브랜드 표기는 붙여 쓴 "혜택연구소" 하나로 통일한다
// (제목 뒤 " | 혜택연구소" 는 app/layout.tsx 의 title.template 이 붙인다).
export const SITE_NAME = '혜택연구소'
export const DEFAULT_OG_IMAGE = '/og-home.png'

type PageMetaInput = {
  /** 브랜드 접미사 없이. absoluteTitle 을 켜면 그대로 쓴다 */
  title: string
  description: string
  /** 대표 주소(쿼리 없이). 예: '/electronics/water-purifier' */
  path: string
  /** 공유 썸네일. 없으면 사이트 기본 이미지 */
  image?: string | null
  absoluteTitle?: boolean
}

// 페이지별 메타데이터. Next 는 openGraph 를 페이지 단위로 통째 덮어쓰므로
// 대표 주소·공유 카드를 여기서 한 번에 채운다.
export function pageMeta({ title, description, path, image, absoluteTitle }: PageMetaInput): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`
  const img = image || DEFAULT_OG_IMAGE
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description,
      url: path,
      siteName: SITE_NAME,
      locale: 'ko_KR',
      type: 'website',
      images: [{ url: img }],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [img] },
  }
}

export const absUrl = (path: string) => `${SITE_URL}${path}`

/** 경로 표시(빵부스러기) 구조화 데이터. 첫 항목 '홈'은 자동으로 붙는다 */
export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: '홈', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absUrl(it.path),
    })),
  }
}

/** 만원 단위 표기: 470000 -> "47만원" */
export function manwon(n: number): string {
  const v = n / 10000
  return `${Number.isInteger(v) ? v : v.toFixed(1)}만원`
}
