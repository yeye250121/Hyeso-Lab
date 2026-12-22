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

const updateSchema = z.object({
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

const selectFields =
  'id, title, slug, content, description, cover_url, published_at, is_published, category_id, created_at, updated_at, category:guide_categories(id, name, slug, display_order)'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!requireAdmin(request)) return unauthorizedResponse()

  try {
    const { data, error } = await getSupabaseAdmin()
      .from('guides')
      .select(selectFields)
      .eq('id', params.id)
      .maybeSingle()
    if (error) throw error
    if (!data) {
      return NextResponse.json({ error: '가이드를 찾을 수 없습니다.' }, { status: 404 })
    }

    return NextResponse.json({ guide: mapGuide(data) })
  } catch (error) {
    return routeError('Admin Guide Detail', error, '가이드를 불러오지 못했습니다.')
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!requireAdmin(request)) return unauthorizedResponse()

  const parsed = updateSchema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.path[0] === 'slug' ? '슬러그는 영문 소문자·숫자·하이픈만 쓸 수 있어요.' : '가이드 입력값을 확인해주세요.' }, { status: 400 })
  }

  try {
    // 공개일은 처음 공개할 때 한 번만 찍는다(비공개로 돌렸다 다시 켜도 유지)
    const { data: before } = await getSupabaseAdmin().from('guides').select('published_at').eq('id', params.id).maybeSingle()
    const { data, error } = await getSupabaseAdmin()
      .from('guides')
      .update({
        title: parsed.data.title,
        slug: parsed.data.slug,
        content: parsed.data.content,
        is_published: parsed.data.isPublished,
        category_id: parsed.data.categoryId ?? null,
        ...(parsed.data.description !== undefined ? { description: parsed.data.description || null } : {}),
        ...(parsed.data.coverUrl !== undefined ? { cover_url: parsed.data.coverUrl || null } : {}),
        ...(parsed.data.isPublished && !before?.published_at ? { published_at: new Date().toISOString() } : {}),
      })
      .eq('id', params.id)
      .select(selectFields)
      .maybeSingle()
    if (error) {
      if (error.code === '23505') {
        return NextResponse.json(
          { error: '이미 사용 중인 슬러그입니다.' },
          { status: 409 }
        )
      }
      throw error
    }
    if (!data) {
      return NextResponse.json({ error: '가이드를 찾을 수 없습니다.' }, { status: 404 })
    }

    revalidateTag(GUIDE_CACHE_TAG)
    return NextResponse.json({ guide: mapGuide(data) })
  } catch (error) {
    return routeError('Admin Guide Update', error, '가이드를 수정하지 못했습니다.')
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  if (!requireAdmin(request)) return unauthorizedResponse()

  try {
    const { data, error } = await getSupabaseAdmin()
      .from('guides')
      .delete()
      .eq('id', params.id)
      .select('id')
      .maybeSingle()
    if (error) throw error
    if (!data) {
      return NextResponse.json({ error: '가이드를 찾을 수 없습니다.' }, { status: 404 })
    }

    revalidateTag(GUIDE_CACHE_TAG)
    return NextResponse.json({ message: '가이드가 삭제되었습니다.' })
  } catch (error) {
    return routeError('Admin Guide Delete', error, '가이드를 삭제하지 못했습니다.')
  }
}
