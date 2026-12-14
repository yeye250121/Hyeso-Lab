'use client';

import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import LeadForm from '@/components/shared/LeadForm';

// 인터넷 상담 신청 시트. 페이지를 옮기지 않고 이름·전화번호만 받아 상담(리드)으로 접수한다.
// 모바일은 아래에서 올라오는 시트, 데스크톱은 가운데 창.
export default function ConsultSheet({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex items-end lg:items-center justify-center" data-testid="consult-sheet">
      <button type="button" aria-label="닫기" onClick={onClose} className="absolute inset-0 bg-black/45 animate-[fadeIn_.2s_ease-out]" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="consult-sheet-title"
        className="relative w-full max-h-[92dvh] overflow-y-auto rounded-t-[24px] bg-white px-6 pt-8 pb-[max(env(safe-area-inset-bottom),28px)] animate-[sheetUp_.28s_cubic-bezier(0.22,1,0.36,1)] lg:w-[430px] lg:rounded-[24px] lg:px-8 lg:pt-9 lg:pb-9"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="consult-sheet-title" className="text-[20px] font-bold text-[#191f28]">상담부터 받아보세요</h2>
          <button type="button" onClick={onClose} aria-label="닫기" data-testid="consult-sheet-close" className="-m-1 p-1 text-[#4e5968] hover:text-[#191f28]">
            <X className="h-6 w-6" />
          </button>
        </div>
        <p className="mt-4 mb-8 text-[14px] leading-relaxed text-[#4e5968] break-keep">
          상품은 상담 후에 결정해도 괜찮아요.
          <br />
          연락처를 남겨주시면 전화로 상담해드릴게요.
        </p>
        <LeadForm initialService="internet" lockService roomy submitLabel="상담 신청하기" source="internet_float" onFinish={onClose} className="" />
      </div>
    </div>,
    document.body
  );
}
