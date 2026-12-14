'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { X } from 'lucide-react';

// 주소가 바뀌는 모달(가로채기 라우트용). 뒤에 원래 보던 페이지가 그대로 남고, 닫으면 그 페이지로 돌아간다.
// 데스크톱은 가운데 뜨는 창, 모바일은 화면 전체를 덮는다.
// transform 을 걸어 두어 안쪽의 fixed 하단 바가 창 기준으로 붙는다.
export default function RouteModal({ children, label }: { children: React.ReactNode; label: string }) {
  const router = useRouter();

  const rootRef = useRef<HTMLDivElement>(null);

  // 모달이 떠 있는 동안 뒤 페이지는 조작·포커스·스크린리더에서 뺀다(inert)
  useEffect(() => {
    const root = rootRef.current;
    const behind = root?.parentElement ? Array.from(root.parentElement.children).filter((el) => el !== root && !el.hasAttribute('inert')) : [];
    behind.forEach((el) => el.setAttribute('inert', ''));
    return () => behind.forEach((el) => el.removeAttribute('inert'));
  }, []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && router.back();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [router]);

  return (
    <div ref={rootRef} className="fixed inset-0 z-50 lg:flex lg:items-center lg:justify-center" data-testid="route-modal">
      <button type="button" aria-label="닫기" onClick={() => router.back()} className="hidden lg:block absolute inset-0 bg-black/45 animate-[fadeIn_.2s_ease-out]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className="relative w-full h-full bg-white overflow-hidden [transform:translateZ(0)] lg:w-[430px] lg:h-[min(880px,calc(100vh-4rem))] lg:rounded-[28px] lg:shadow-[0_24px_80px_rgba(0,0,0,0.28)]"
      >
        <div className="h-full overflow-y-auto" data-scroll-root>
          {children}
        </div>
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="닫기"
          data-testid="route-modal-close"
          className="absolute top-4 right-4 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-[#f2f4f6] text-[#4e5968] hover:bg-[#e5e8eb]"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
