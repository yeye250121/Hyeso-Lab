'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import dynamic from 'next/dynamic'
import AdminLayout from '@/components/admin/AdminLayout'
import api from '@/lib/admin/api'
import { ArrowLeft, Save, Plus, X, ChevronDown } from 'lucide-react'
import { useConsole } from '@/lib/admin/useConsole'

// Dynamic import to avoid SSR issues with TipTap
const TipTapEditor = dynamic(() => import('@/components/admin/TipTapEditor'), {
  ssr: false,
  loading: () => (
    <div className="border border-border rounded-card p-8 bg-white flex items-center justify-center">
      <div className="w-8 h-8 border-4 border-action-primary border-t-transparent rounded-full animate-spin" />
    </div>
  ),
})

interface Category {
  id: string
  name: string
  slug: string
}

export default function EditGuidePage() {
  const { path: cp } = useConsole()
  const router = useRouter()
  const params = useParams()
  const guideId = params.id as string

  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [content, setContent] = useState('')
  const [description, setDescription] = useState('')
  const [coverUrl, setCoverUrl] = useState('')
  const [coverUploading, setCoverUploading] = useState(false)

  const uploadCover = async (file: File) => {
    setCoverUploading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await api.post('/admin/guides/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
      setCoverUrl(res.data.url)
    } catch (err: any) {
      alert(err.response?.data?.error || '이미지 업로드에 실패했습니다')
    } finally {
      setCoverUploading(false)
    }
  }
  const [isPublished, setIsPublished] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')

  // Category state
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null)
  const [showCategoryDropdown, setShowCategoryDropdown] = useState(false)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [isCreatingCategory, setIsCreatingCategory] = useState(false)

  useEffect(() => {
    fetchCategories()
    fetchGuide()
  }, [guideId])

  const fetchCategories = async () => {
    try {
      const response = await api.get('/admin/categories')
      setCategories(response.data.categories)
    } catch (error) {
      console.error('Failed to fetch categories:', error)
    }
  }

  const fetchGuide = async () => {
    try {
      const response = await api.get(`/admin/guides/${guideId}`)
      const guide = response.data.guide
      setTitle(guide.title)
      setSlug(guide.slug)
      setContent(guide.content)
      setDescription(guide.description || '')
      setCoverUrl(guide.coverUrl || '')
      setIsPublished(guide.isPublished)
      setSelectedCategoryId(guide.categoryId || null)
    } catch (error) {
      console.error('Failed to fetch guide:', error)
      router.push(cp('/contents'))
    } finally {
      setIsLoading(false)
    }
  }

  const handleCreateCategory = async () => {
    if (!newCategoryName.trim()) return

    setIsCreatingCategory(true)
    try {
      const response = await api.post('/admin/categories', { name: newCategoryName.trim() })
      const newCategory = response.data.category
      setCategories([...categories, newCategory])
      setSelectedCategoryId(newCategory.id)
      setNewCategoryName('')
      setShowCategoryDropdown(false)
    } catch (err: any) {
      alert(err.response?.data?.error || '카테고리 생성 실패')
    } finally {
      setIsCreatingCategory(false)
    }
  }

  const handleSave = async () => {
    if (!title.trim()) {
      setError('제목을 입력해주세요')
      return
    }
    if (!slug.trim()) {
      setError('슬러그를 입력해주세요')
      return
    }
    if (!content.trim() || content === '<p></p>') {
      setError('내용을 입력해주세요')
      return
    }

    setIsSaving(true)
    setError('')

    try {
      await api.put(`/admin/guides/${guideId}`, {
        title,
        slug,
        content,
        description,
        coverUrl,
        isPublished,
        categoryId: selectedCategoryId,
      })
      router.push(cp('/contents'))
    } catch (err: any) {
      setError(err.response?.data?.error || '저장에 실패했습니다')
    } finally {
      setIsSaving(false)
    }
  }

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId)

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-4 border-action-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.back()}
              className="p-2 text-text-secondary hover:text-text-primary transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-headline text-text-primary">글 수정</h1>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-action-primary text-white rounded-button text-body hover:bg-action-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="w-5 h-5" />
            {isSaving ? '저장 중...' : '저장'}
          </button>
        </div>

        <div className="bg-bg-card rounded-card p-6 space-y-4">
          <div>
            <label className="block text-small text-text-secondary mb-2">
              제목
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-bg-primary rounded-button text-body text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-action-primary"
              placeholder="검색할 때 쓰는 말이 들어가게. 예: 인터넷 약정 끝나면 해야 할 일"
            />
          </div>

          <div>
            <label className="block text-small text-text-secondary mb-2">
              슬러그 (URL)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-body text-text-tertiary">hyeso.kr/contents/</span>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                className="flex-1 px-4 py-3 bg-bg-primary rounded-button text-body text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-action-primary"
                placeholder="url-slug"
              />
            </div>
          </div>

          <div>
            <label className="block text-small text-text-secondary mb-2">
              요약문 <span className="text-text-tertiary">· 검색 결과와 글 목록에 보여요 ({description.length}/120)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value.slice(0, 300))}
              rows={2}
              className="w-full px-4 py-3 bg-bg-primary rounded-button text-body text-text-primary placeholder:text-text-tertiary focus:ring-2 focus:ring-action-primary resize-none"
              placeholder="이 글이 어떤 질문에 답하는지 한두 문장으로. 비워 두면 본문 앞부분을 씁니다"
            />
          </div>

          <div>
            <label className="block text-small text-text-secondary mb-2">
              커버 이미지 <span className="text-text-tertiary">· 목록 썸네일, 글 맨 위, 카톡·검색 미리보기에 쓰여요. 가로 1200px 이상 16:9 권장, 글자 없는 사진·그림으로</span>
            </label>
            <div className="flex items-center gap-4">
              {coverUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={coverUrl} alt="" className="h-[90px] w-[160px] rounded-button object-cover bg-bg-primary" />
              ) : (
                <div className="flex h-[90px] w-[160px] items-center justify-center rounded-button bg-bg-primary text-small text-text-tertiary">없음</div>
              )}
              <div className="flex flex-col items-start gap-2">
                <label className="cursor-pointer px-4 py-2 bg-bg-primary rounded-button text-small text-text-primary hover:bg-border transition-colors">
                  {coverUploading ? '올리는 중...' : coverUrl ? '바꾸기' : '이미지 올리기'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={coverUploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0]
                      if (f) uploadCover(f)
                      e.target.value = ''
                    }}
                  />
                </label>
                {coverUrl && (
                  <button type="button" onClick={() => setCoverUrl('')} className="text-small text-text-tertiary hover:text-error">
                    지우기
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Category Selector */}
          <div>
            <label className="block text-small text-text-secondary mb-2">
              카테고리
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowCategoryDropdown(!showCategoryDropdown)}
                className="w-full flex items-center justify-between px-4 py-3 bg-bg-primary rounded-button text-body text-left focus:ring-2 focus:ring-action-primary"
              >
                <span className={selectedCategory ? 'text-text-primary' : 'text-text-tertiary'}>
                  {selectedCategory?.name || '카테고리 선택 (선택사항)'}
                </span>
                <ChevronDown className={`w-5 h-5 text-text-tertiary transition-transform ${showCategoryDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showCategoryDropdown && (
                <div className="absolute z-10 w-full mt-1 bg-white rounded-card border border-border shadow-lg max-h-64 overflow-y-auto">
                  {/* 미분류 옵션 */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategoryId(null)
                      setShowCategoryDropdown(false)
                    }}
                    className={`w-full px-4 py-3 text-left text-body hover:bg-bg-primary transition-colors ${
                      selectedCategoryId === null ? 'bg-action-primary/10 text-action-primary' : 'text-text-secondary'
                    }`}
                  >
                    미분류
                  </button>

                  {/* 기존 카테고리 목록 */}
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => {
                        setSelectedCategoryId(category.id)
                        setShowCategoryDropdown(false)
                      }}
                      className={`w-full px-4 py-3 text-left text-body hover:bg-bg-primary transition-colors ${
                        selectedCategoryId === category.id ? 'bg-action-primary/10 text-action-primary' : 'text-text-primary'
                      }`}
                    >
                      {category.name}
                    </button>
                  ))}

                  {/* 새 카테고리 추가 */}
                  <div className="border-t border-border p-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(e) => setNewCategoryName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory()}
                        placeholder="새 카테고리 이름"
                        className="flex-1 px-3 py-2 text-small bg-bg-primary rounded border border-border focus:ring-2 focus:ring-action-primary"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <button
                        type="button"
                        onClick={handleCreateCategory}
                        disabled={isCreatingCategory || !newCategoryName.trim()}
                        className="p-2 bg-action-primary text-white rounded hover:bg-action-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {selectedCategory && (
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-action-primary/10 text-action-primary rounded-full text-small">
                  {selectedCategory.name}
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryId(null)}
                    className="hover:bg-action-primary/20 rounded-full p-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isPublished"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
              className="w-5 h-5 rounded border-border text-action-primary focus:ring-action-primary"
            />
            <label htmlFor="isPublished" className="text-body text-text-primary">
              공개
            </label>
          </div>
        </div>

        <div>
          <label className="block text-small text-text-secondary mb-2">
            내용
          </label>
          <TipTapEditor content={content} onChange={setContent} />
        </div>

        {error && (
          <p className="text-small text-error text-center">{error}</p>
        )}
      </div>
    </AdminLayout>
  )
}
