import { notFound } from 'next/navigation'
import { CONSOLES, type ConsoleName } from '@/lib/admin/console'

// 콘솔 주소는 /owner, /admin, /partners 셋뿐이다. [console] 이 /rss.xml·/아무거나 같은 다른 첫 조각까지
// 받아서 관리자 로그인으로 넘기던 것을 막는다: 셋이 아니면 404.
// 로그인 보호는 여기가 아니라 middleware.ts(세 콘솔 경로)와 각 API 의 requireAdmin 이 맡는다. 이 파일은 보호를 풀지 않는다.
// 주의: generateStaticParams 로 막으면 /owner 같은 콘솔 첫 화면이 빌드 때 굳어져, 로그인한 사람도 로그인 화면으로 보낸다.
// 요청마다 쿠키를 봐야 하므로 항상 동적으로 둔다.
export const dynamic = 'force-dynamic'

export default function ConsoleLayout({ children, params }: { children: React.ReactNode; params: { console: string } }) {
  if (!CONSOLES.includes(params.console as ConsoleName)) notFound()
  return children
}
