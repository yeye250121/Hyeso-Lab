import Navbar from '@/components/shared/Navbar';

// 상품 상세 로딩 스켈레톤. 카드를 누르면 서버 응답을 기다리지 않고 바로 이 화면으로 넘어간 뒤 내용이 채워진다.
// 실제 상세(page.tsx)와 같은 뼈대: 좌 정사각 이미지, 우 브랜드·상품명·요금 선택, 모바일 하단 신청 바.
const B = 'skel bg-[#e5e8eb] rounded-lg';

export default function ProductLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white" data-testid="pdp-skeleton" aria-busy="true">
      <div className="hidden lg:block">
        <Navbar />
      </div>
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pb-28 lg:pb-24 lg:pt-8">
        <div className={`hidden lg:block h-4 w-64 mb-6 ${B}`} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
          <div className="-mx-6 lg:mx-0">
            <div className="skel w-full aspect-square bg-[#eef0f3] lg:rounded-2xl" />
          </div>
          <div>
            <div className={`h-4 w-16 ${B}`} />
            <div className={`mt-3 h-8 w-4/5 ${B}`} />
            <div className={`mt-3 h-4 w-32 ${B}`} />
            <div className="mt-4 flex gap-1.5">
              <div className={`h-6 w-14 ${B}`} />
              <div className={`h-6 w-16 ${B}`} />
              <div className={`h-6 w-12 ${B}`} />
            </div>
            <div className={`mt-8 h-4 w-20 ${B}`} />
            <div className="mt-3 grid grid-cols-3 gap-2">
              <div className={`h-12 !rounded-xl ${B}`} />
              <div className={`h-12 !rounded-xl ${B}`} />
              <div className={`h-12 !rounded-xl ${B}`} />
            </div>
            <div className={`mt-6 h-4 w-20 ${B}`} />
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className={`h-12 !rounded-xl ${B}`} />
              <div className={`h-12 !rounded-xl ${B}`} />
            </div>
            <div className={`mt-8 h-24 !rounded-2xl ${B}`} />
            <div className={`hidden lg:block mt-4 h-14 !rounded-2xl ${B}`} />
          </div>
        </div>
      </main>
      <div className="lg:hidden fixed inset-x-0 bottom-0 bg-white border-t border-gray-100 px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]">
        <div className={`h-[52px] !rounded-2xl ${B}`} />
      </div>
    </div>
  );
}
