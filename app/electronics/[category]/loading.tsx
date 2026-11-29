import Navbar from '@/components/shared/Navbar';

// 카테고리 목록 로딩 스켈레톤. 타일·탭을 누르면 바로 이 화면으로 넘어간 뒤 상품이 채워진다.
// 실제 목록(page.tsx)과 같은 뼈대: 검색 줄 → 카테고리 레일 → 필터 줄 → 상품 카드 그리드(모바일 2열, 데스크톱 4열).
// 상품 상세는 [slug]/loading.tsx 가 따로 맡는다.
const B = 'skel bg-[#e5e8eb] rounded-lg';

export default function CategoryLoading() {
  return (
    <div className="min-h-screen flex flex-col bg-white" data-testid="category-skeleton" aria-busy="true">
      <Navbar />
      <div className="border-b border-gray-100">
        <div className="max-w-[1100px] mx-auto px-6 pt-3 pb-2.5">
          <div className={`h-[46px] !rounded-xl ${B}`} />
          <div className="mt-3 flex gap-2">
            <div className={`h-8 w-12 ${B}`} />
            <div className={`h-8 w-20 ${B}`} />
            <div className={`h-8 w-16 ${B}`} />
          </div>
        </div>
      </div>
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 pt-4 pb-24">
        <div className="flex gap-2 overflow-hidden">
          {[64, 72, 56, 88, 64, 72].map((w, i) => (
            <div key={i} className={`h-9 shrink-0 !rounded-full ${B}`} style={{ width: w }} />
          ))}
        </div>
        <div className="mt-5 flex items-center justify-between">
          <div className={`h-5 w-24 ${B}`} />
          <div className={`h-5 w-16 ${B}`} />
        </div>
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i}>
              <div className="skel aspect-[5/6] rounded-2xl bg-[#eef0f3]" />
              <div className={`mt-2.5 h-4 w-4/5 ${B}`} />
              <div className={`mt-1.5 h-4 w-1/2 ${B}`} />
              <div className={`mt-2 h-5 w-2/3 ${B}`} />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
