import Navbar from '@/components/shared/Navbar'
import Footer from '@/components/shared/Footer'
import DocBlocks from '@/components/apply/DocBlocks'
import { TERMS_DOC } from '@/lib/content/agreements'

export const metadata = {
  title: '이용약관',
  robots: { index: false },
}

// 본문은 lib/content/agreements.ts 에 있다. 신청서의 동의 항목 "보기"와 같은 내용을 쓴다.
export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar />
      <main className="flex-1 w-full max-w-[720px] mx-auto px-6 py-12" data-testid="terms-page">
        <h1 className="mb-8 text-[22px] font-semibold text-[#191f28]">{TERMS_DOC.title}</h1>
        <DocBlocks doc={TERMS_DOC} />
      </main>
      <Footer />
    </div>
  )
}
