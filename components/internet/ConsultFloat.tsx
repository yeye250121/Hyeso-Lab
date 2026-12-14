'use client';

import { useEffect, useState } from 'react';
import ConsultSheet from './ConsultSheet';

// 인터넷 메인 하단에 떠 있는 상담 입구. 한 줄로 묻고, 누르면 상담 신청 시트를 연다.
// 내려 읽는 동안에는 아래로 숨고, 위로 올리거나 스크롤을 멈추면 다시 올라온다.
export default function ConsultFloat() {
  const [shown, setShown] = useState(true);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    let idle: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      const y = window.scrollY;
      const d = y - last;
      if (Math.abs(d) < 6) return; // 미세한 흔들림은 무시
      setShown(d < 0 || y < 80);
      last = y;
      clearTimeout(idle);
      idle = setTimeout(() => setShown(true), 900);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      clearTimeout(idle);
    };
  }, []);

  return (
    <div
      data-testid="consult-float"
      data-shown={shown}
      className={`fixed inset-x-0 bottom-0 z-30 pointer-events-none transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'
      }`}
    >
      {/* 본문 위에 얹혀도 글자가 읽히게 아래에서 위로 흰색이 옅어진다 */}
      <div className="bg-[linear-gradient(to_top,#fff_0%,#fff_74%,rgba(255,255,255,0)_100%)] px-5 pt-10 pb-[max(env(safe-area-inset-bottom),16px)]">
        <div className={`mx-auto max-w-[420px] ${shown ? 'pointer-events-auto' : ''}`}>
          <p className="mb-2.5 text-center text-[14px] text-[#4e5968]">인터넷이 처음이신가요?</p>
          <button
            type="button"
            onClick={() => setOpen(true)}
            data-testid="consult-float-cta"
            tabIndex={shown ? undefined : -1}
            className="flex h-[54px] w-full items-center justify-center rounded-2xl bg-[#ff8fab] text-[16px] font-bold text-white transition-[background-color,transform] hover:bg-[#ff7a9c] active:scale-[0.98]"
          >
            상담 후 결정하기
          </button>
        </div>
      </div>
      {open && <ConsultSheet onClose={() => setOpen(false)} />}
    </div>
  );
}
