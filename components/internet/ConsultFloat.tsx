import Link from 'next/link';

// 인터넷 메인 하단에 떠 있는 상담 입구. 처음이라 고르기 어려운 사람에게 한 줄로 묻고 상담으로 보낸다.
export default function ConsultFloat() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-4 pb-[max(env(safe-area-inset-bottom),14px)] pointer-events-none" data-testid="consult-float">
      <div className="pointer-events-auto mx-auto flex max-w-[480px] items-center justify-between gap-3 rounded-2xl border border-[#e5e8eb] bg-white py-2.5 pl-5 pr-2.5 shadow-[0_8px_28px_rgba(25,31,40,0.14)]">
        <p className="text-[14px] font-semibold text-[#333d4b] break-keep">인터넷이 처음이신가요?</p>
        <Link
          href="/apply?service=internet"
          data-testid="consult-float-cta"
          className="shrink-0 inline-flex h-11 items-center justify-center rounded-xl bg-[#333d4b] px-4 text-[14px] font-semibold text-white transition-colors hover:bg-[#191f28]"
        >
          상담 후 결정하기
        </Link>
      </div>
    </div>
  );
}
