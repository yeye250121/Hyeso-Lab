import Link from 'next/link'
import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'

export const metadata = { title: '페이지를 찾을 수 없어요', robots: { index: false } }

// 없는 주소(404). 상태 코드는 Next 가 404 로 내려준다.
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 w-full max-w-[1100px] mx-auto px-6 py-24 lg:py-32" data-testid="not-found">
        <p className="text-[15px] font-bold text-[#e8527d]">404</p>
        <h1 className="mt-3 text-[28px] font-bold leading-[1.35] text-[#191f28] break-keep lg:text-[40px]">페이지를 찾을 수 없어요</h1>
        <p className="mt-4 text-[16px] leading-[1.65] text-[#6b7684] break-keep lg:text-[17px]">주소가 바뀌었거나 없는 페이지예요. 주소를 다시 확인해 주세요.</p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/" className="inline-flex h-[52px] items-center rounded-2xl bg-[#ff8fab] px-6 text-[16px] font-bold text-white hover:bg-[#ff7a9c]">
            홈으로 가기
          </Link>
          <Link href="/contents" className="inline-flex h-[52px] items-center rounded-2xl bg-[#f2f4f6] px-6 text-[16px] font-bold text-[#4e5968] hover:bg-[#e5e8eb]">
            콘텐츠 보기
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
