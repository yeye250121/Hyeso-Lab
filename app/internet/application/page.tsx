import Navbar from '@/components/shared/Navbar';
import { ApplicationScreen } from '@/components/internet/InternetScreens';

// 인터넷 셀프 가입 신청서. 설정기·추천의 "신청하기"(?product=)로 들어오면 상품이 미리 채워진다.
// 상담 신청(명세서) 뒤 알림톡 링크(?lead=)로 들어오면 이름·전화번호가 미리 채워진다.
// 인터넷 탭 안에서 눌러 들어오면 같은 본문이 모달로 뜬다(app/internet/@modal).
export const dynamic = 'force-dynamic';

export const metadata = {
  title: '인터넷 신청서 작성하기',
  description: '인터넷·TV 가입 신청서를 직접 작성하세요. 접수 후 담당자가 확인해 연락드립니다.',
};

export default function InternetApplicationPage({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  return (
    <div className="min-h-screen flex flex-col bg-white lg:bg-[#f2f4f6]">
      <Navbar />
      <main className="flex-1 w-full lg:flex lg:items-start lg:justify-center lg:py-6">
        <div className="lg:w-[430px] lg:h-[min(880px,calc(100vh-7rem))] lg:rounded-[28px] lg:bg-white lg:shadow-[0_12px_40px_rgba(51,61,75,0.12)] lg:overflow-hidden lg:[transform:translateZ(0)]">
          <div className="lg:h-full lg:overflow-y-auto" data-scroll-root>
            <ApplicationScreen searchParams={searchParams} />
          </div>
        </div>
      </main>
    </div>
  );
}
