'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { agreementDoc, type AgreementContext } from '@/lib/content/agreements';
import DocBlocks from './DocBlocks';

// 동의 항목 옆 "보기". 누르면 그 항목의 본문이 시트로 뜬다. 본문이 없는 항목이면 아무것도 그리지 않는다.
export default function AgreementDocButton({ k, context, className = '' }: { k: string; context: AgreementContext; className?: string }) {
  const [open, setOpen] = useState(false);
  const doc = agreementDoc(k, context);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!doc) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        data-testid={`agree-view-${k}`}
        className={`shrink-0 px-2 py-1 -my-1 text-[13px] font-medium text-gray-400 underline underline-offset-2 hover:text-[#333d4b] ${className}`}
      >
        보기
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center" data-testid="agreement-doc">
            <button type="button" aria-label="닫기" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/40" />
            <div role="dialog" aria-label={doc.title} className="relative w-full max-w-[560px] max-h-[85vh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-white">
              <div className="flex items-center justify-between px-6 pt-6 pb-4">
                <p className="text-[18px] font-semibold text-[#333d4b]">{doc.title}</p>
                <button type="button" onClick={() => setOpen(false)} aria-label="닫기" className="p-1 -m-1 text-gray-400 hover:text-[#333d4b]">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="overflow-y-auto px-6 pb-4">
                <DocBlocks doc={doc} />
              </div>
              <div className="px-6 pt-3 pb-[max(env(safe-area-inset-bottom),16px)]">
                <button type="button" onClick={() => setOpen(false)} className="w-full py-3.5 rounded-xl bg-[#f2f4f6] text-[15px] font-semibold text-[#333d4b] hover:bg-[#eceef1]">
                  확인
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
