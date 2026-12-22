import { NextRequest, NextResponse } from 'next/server'
import { getBalance, isSolapiConfigured } from '@/lib/solapi'

// 솔라피는 30일간 쓰지 않은 API 키를 자동으로 꺼 버린다(2026-12 에 실제로 꺼져 알림톡이 멈췄다).
// 접수가 뜸한 달에도 키가 "사용 중"으로 남도록 하루 한 번 잔액을 조회한다(vercel.json 의 crons).
// Vercel 이 CRON_SECRET 을 Authorization 헤더로 붙여 호출한다. 그 외 호출은 거절한다.
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 })
  }
  if (!isSolapiConfigured()) return NextResponse.json({ error: 'SOLAPI env is not configured.' }, { status: 503 })

  try {
    const { balance } = await getBalance()
    // 잔액이 바닥나면 발송이 NotEnoughBalance 로 실패한다. 로그에서 바로 보이게 남긴다.
    if (balance < 1000) console.warn(`[solapi-keepalive] low balance: ${balance}`)
    return NextResponse.json({ ok: true, lowBalance: balance < 1000, at: new Date().toISOString() })
  } catch (error) {
    // 키가 꺼졌거나 권한이 빠진 경우. Vercel 로그에 에러로 남는다.
    console.error('[solapi-keepalive] failed:', error instanceof Error ? error.message : error)
    return NextResponse.json({ ok: false }, { status: 502 })
  }
}
