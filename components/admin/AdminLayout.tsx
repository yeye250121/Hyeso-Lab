'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useAuthStore } from '@/lib/admin/store'
import api from '@/lib/admin/api'
import Sidebar from './Sidebar'
import { useConsole } from '@/lib/admin/useConsole'
import PushRegistrar from '@/components/admin/PushRegistrar'
import { PageSkeleton } from '@/components/admin/Skeleton'
import { useSidebarStore } from '@/lib/admin/sidebarStore'
import { Menu, X } from 'lucide-react'

const LOGO_URL = 'https://urxbdqmrsfzmztkacfiv.supabase.co/storage/v1/object/public/HYESO-LAB/logos/hyeso-mark.png'

interface AdminLayoutProps {
  children: React.ReactNode
  /** 라이브러리처럼 본문이 넓어야 하는 화면: 컨테이너 폭을 1240 → 1610px(130%) 로 */
  wide?: boolean
}

export default function AdminLayout({ children, wide = false }: AdminLayoutProps) {
  const router = useRouter()
  const { setAdmin } = useAuthStore()
  const { path: cp } = useConsole()
  const { collapsed, setCollapsed } = useSidebarStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    // 다크모드는 없앴다. 예전에 저장된 설정이 남아 있어도 적용하지 않는다.
    document.documentElement.classList.remove('dark')
    try { localStorage.removeItem('theme') } catch { /* ignore */ }
    // 이미 로그인 정보가 저장돼 있으면 화면을 바로 그리고, 세션 확인은 뒤에서 한다(실패하면 로그인으로).
    // 페이지를 옮길 때마다 화면 전체가 스피너로 바뀌던 것을 없앤다. 데이터 API 는 서버에서 따로 인증하므로 안전하다.
    if (useAuthStore.getState().admin) setIsChecking(false)
    const verifySession = async () => {
      try {
        const response = await api.get('/admin/auth/session')
        setAdmin(response.data.admin)
        setIsChecking(false)
      } catch {
        router.replace('/admin/login')
      }
    }

    verifySession()
  }, [])

  return (
    <div className="min-h-screen bg-bg-primary">
      {/* 데스크탑 사이드바. 접으면 아예 그리지 않고, 왼쪽 위 햄버거로 다시 연다 */}
      {!collapsed && (
        <div className="hidden lg:block">
          <Sidebar />
        </div>
      )}
      {collapsed && (
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="메뉴 펼치기"
          data-testid="sidebar-open"
          className="hidden lg:flex fixed top-5 left-5 z-40 w-8 h-8 items-center justify-center text-text-secondary hover:text-text-primary"
        >
          <Menu className="w-5 h-5" />
        </button>
      )}

      {/* 모바일 헤더 */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-bg-card border-b border-border flex items-center justify-between px-4 z-40">
        <Link href={cp('/')} className="flex items-center gap-2">
          <Image src={LOGO_URL} alt="혜택 연구소" width={512} height={512} className="h-6 w-6" />
          <span className="text-body font-semibold text-text-primary">혜택연구소</span>
        </Link>
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label={isMobileMenuOpen ? '메뉴 닫기' : '메뉴 열기'}
          data-testid="mobile-menu-open"
          className="p-2 text-text-secondary"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* 모바일 메뉴 오버레이 (오른쪽에서 열림) */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-overlay"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div className="absolute right-0 top-0 bottom-0 w-[280px] bg-bg-card animate-slide-left shadow-xl" data-testid="mobile-menu">
            <Sidebar isMobile />
          </div>
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <main className={`${collapsed ? 'lg:ml-0' : 'lg:ml-[224px]'} pt-16 lg:pt-0 min-h-screen`}>
        <div className={`${wide ? 'max-w-[1610px]' : 'max-w-[1240px]'} mx-auto p-5 lg:px-10 lg:py-8 ${collapsed ? 'lg:pt-[72px]' : ''}`}>{isChecking ? <PageSkeleton /> : children}</div>
        {!isChecking && <PushRegistrar />}
      </main>
    </div>
  )
}
