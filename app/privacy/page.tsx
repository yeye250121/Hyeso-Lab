import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import DocBlocks from '@/components/apply/DocBlocks'
import { PRIVACY_POLICY } from '@/lib/content/agreements'

export const metadata = {
  title: '개인정보처리방침',
  robots: { index: false },
}

// 본문은 lib/content/agreements.ts 에 있다. 신청서의 동의 항목 "보기"와 같은 내용을 쓴다.
export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 w-full max-w-[720px] mx-auto px-6 py-12" data-testid="privacy-page">
        <h1 className="mb-8 text-[22px] font-semibold text-[#191f28]">{PRIVACY_POLICY.title}</h1>
        <DocBlocks doc={PRIVACY_POLICY} />
      </main>
      <Footer />
    </div>
  )
}
