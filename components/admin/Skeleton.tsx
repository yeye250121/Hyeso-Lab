// 콘솔 공용 스켈레톤. 데이터를 처음 불러오는 동안 실제 목록과 같은 모양의 회색 틀을 보여준다.
// - 0.15초 안에 끝나는 로딩에서는 보이지 않는다(.skel-in 이 늦게 나타남) → 번쩍임 방지
// - 깜빡임은 1.6초 주기로 은은하게, "동작 줄이기" 설정이면 끈다(globals.css)
export function Skel({ className = '' }: { className?: string }) {
  return <span className={`skel block rounded-md bg-[#e5e8eb] ${className}`} />
}

/** 모바일 카드 목록(<ul> 안에 넣는다). 실제 카드와 비슷한 높이 */
export function ListSkeleton({ rows = 5, card = 'rounded-card' }: { rows?: number; card?: string }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} aria-hidden className={`skel-in ${card} bg-bg-card px-5 py-4`}>
          <div className="flex items-center justify-between gap-3">
            <Skel className="h-4 w-[38%]" />
            <Skel className="h-5 w-14 rounded-full" />
          </div>
          <Skel className="mt-3 h-3.5 w-[62%]" />
          <Skel className="mt-2 h-3 w-[30%]" />
        </li>
      ))}
    </>
  )
}

const WIDTHS = ['w-[70%]', 'w-[55%]', 'w-[80%]', 'w-[45%]', 'w-[65%]', 'w-[50%]']

/** 데스크톱 표 행(<tbody> 안에 넣는다) */
export function TableSkeleton({ cols, rows = 6, pad = 'px-4' }: { cols: number; rows?: number; pad?: string }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} aria-hidden className="skel-in border-b border-border last:border-0">
          {Array.from({ length: cols }).map((_, c) => (
            <td key={c} className={`${pad} py-4`}><Skel className={`h-3.5 ${WIDTHS[(r + c) % WIDTHS.length]}`} /></td>
          ))}
        </tr>
      ))}
    </>
  )
}

/** 콘솔 본문 전체 자리(세션 확인 중) */
export function PageSkeleton() {
  return (
    <div aria-hidden data-testid="page-skeleton">
      <Skel className="skel-in h-7 w-40" />
      <Skel className="skel-in mt-3 h-4 w-64" />
      <ul className="mt-6 space-y-2.5"><ListSkeleton rows={5} /></ul>
    </div>
  )
}
