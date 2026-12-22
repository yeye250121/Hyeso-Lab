import { NextRequest, NextResponse } from 'next/server'
import { revalidateTag } from 'next/cache'
import { GUIDE_CACHE_TAG } from '@/lib/guideApi'
import { z } from 'zod'
import { getSupabaseAdmin } from '@/lib/supabase-admin'
import {
  requireAdmin,
  routeError,
  unauthorizedResponse,
} from '@/lib/admin/route'

const guideSchema = z.object({
  title: z.string().trim().min(1).max(200),
  slug: z.string().trim().min(1).max(200).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, '슬러그는 영문 소문자·숫자·하이픈만 쓸 수 있어요.'),
  content: z.string().trim().min(1).max(500_000),
  isPublished: z.boolean(),
  categoryId: z.string().uuid().nullable().optional(),
  // 검색 결과·목록에 보이는 요약문. 목록의 공개 토글처럼 이 값을 안 보내는 요청은 기존 값을 건드리지 않는다
  description: z.string().trim().max(300).nullable().optional(),
  coverUrl: z.string().trim().url().max(1000).nullable().optional().or(z.literal('')),
})

function normalizeCategory(category: any) {
  if (!category) return null
  return Array.isArray(category) ? category[0] ?? null : category
}

function mapGuide(guide: any) {
  return {
    id: guide.id,
    title: guide.title,
    slug: guide.slug,
    content: guide.content,
    isPublished: guide.is_published,
    description: guide.description ?? '',
    coverUrl: guide.cover_url ?? '',
    publishedAt: guide.published_at,
    categoryId: guide.category_id,
    category: normalizeCategory(guide.category),
    createdAt: guide.created_at,
    updatedAt: guide.updated_at,
  }
}

export async function GET(request: NextRequest) {
  if (!requireAdmin(request)) return unauthorizedResponse()

  try {
    const { data, error } = await getSupabaseAdmin()
      .from('guides')
      .select(
        'id, title, slug, content, description, cover_url, published_at, is_published, category_id, created_at, updated_at, category:guide_categories(id, name, slug, display_order)'
      )
      .order('updated_at', { ascending: false })
    if (error) throw error

    return NextResponse.json({ guides: (data ?? []).map(mapGuide) })
  } catch (error) {
    return routeError('Admin Guides', error, '가이드를 불러오지 못했습니다.')
  }
}

export async function POST(request: NextRequest) {
  const admin = requireAdmin(request)
  if (!admin) return unauthorizedResponse()

  const parsed = guideSchema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.path[0] === 'slug' ? '슬러그는 영문 소문자·숫자·하이픈만 쓸 수 있어요.' : '가이드 입력값을 확인해주세요.' }, { status: 400 })
  }

  try {
    const { data, error } = await getSupabaseAdmin()
      .from('guides')
      .insert({
        title: parsed.data.title,
        slug: parsed.data.slug,
        content: parsed.data.content,
        is_published: parsed.data.isPublished,
        description: parsed.data.description || null,
        cover_url: parsed.data.coverUrl || null,
        published_at: parsed.data.isPublished ? new Date().toISOString() : null,
        category_id: parsed.data.categoryId ?? null,
        created_by: admin.id,
      })
      .select(
        'id, title, slug, content, description, cover_url, published_at, is_published, category_id, created_at, updated_at, category:guide_categories(id, name, slug, display_order)'
      )
      .single()
    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: '이미 사용 중인 슬러그입니다.' },
          { status: 409 }
        )
      }
      throw error
    }

    revalidateTag(GUIDE_CACHE_TAG)
    return NextResponse.json({ guide: mapGuide(data) }, { status: 201 })
  } catch (error) {
    return routeError('Admin Guide Create', error, '가이드를 저장하지 못했습니다.')
  }
}
