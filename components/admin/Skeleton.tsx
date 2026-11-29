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

/** 오너·관리자 홈: 숫자 카드 4장 + 방문 추이 줄 + 차트·최근 목록 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-hidden data-testid="dashboard-skeleton">
      <Skel className="skel-in h-7 w-16" />
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skel-in bg-bg-card rounded-card p-5">
            <div className="flex items-center justify-between"><Skel className="h-4 w-28" /><Skel className="h-9 w-9 rounded-xl" /></div>
            <Skel className="mt-4 h-8 w-16" />
            <Skel className="mt-3 h-3 w-[70%]" />
          </div>
        ))}
      </div>
      <div className="skel-in bg-bg-card rounded-card px-5 py-4"><Skel className="h-5 w-24" /></div>
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="skel-in bg-bg-card rounded-card p-5 md:p-6">
          <Skel className="h-5 w-36" />
          <div className="mt-5 flex items-end gap-2 h-36">{[40, 70, 30, 90, 55, 75, 45].map((h, i) => <div key={i} className="flex-1 flex items-end h-full"><span className="skel block w-full rounded-t bg-[#e5e8eb]" style={{ height: `${h}%` }} /></div>)}</div>
        </div>
        <div className="skel-in bg-bg-card rounded-card p-5 md:p-6 xl:col-span-2">
          <Skel className="h-5 w-32" />
          <div className="mt-4 space-y-4">{Array.from({ length: 5 }).map((_, i) => <Skel key={i} className={`h-4 ${WIDTHS[i % WIDTHS.length]}`} />)}</div>
        </div>
      </div>
    </div>
  )
}

/** 라이브러리 왼쪽 문서 트리 */
export function TreeSkeleton() {
  return (
    <div className="px-2 py-2 space-y-3" aria-hidden>
      {['w-[70%]', 'w-[50%] ml-4', 'w-[60%] ml-4', 'w-[65%]', 'w-[45%] ml-4', 'w-[55%]'].map((w, i) => <Skel key={i} className={`skel-in h-4 ${w}`} />)}
    </div>
  )
}

/** 파트너 라이브러리 갤러리: 제목 + 탭 + 카드 격자 */
export function GallerySkeleton() {
  return (
    <div className="space-y-5" aria-hidden data-testid="gallery-skeleton">
      <Skel className="skel-in h-8 w-32" />
      <div className="flex gap-1.5">{[64, 84, 96].map((w) => <span key={w} className="skel block h-9 rounded-full bg-[#e5e8eb]" style={{ width: w }} />)}</div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-5 gap-y-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <li key={i} className="skel-in">
            <Skel className="aspect-[16/10] rounded-2xl" />
            <Skel className="mt-3 h-3 w-16" />
            <Skel className="mt-2 h-4 w-[75%]" />
            <Skel className="mt-2 h-3 w-20" />
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 문서 한 장: 제목 + 본문 줄 */
export function DocSkeleton() {
  return (
    <div className="rounded-card bg-bg-card px-5 py-6 lg:px-8" aria-hidden data-testid="doc-skeleton">
      <Skel className="skel-in h-3.5 w-40" />
      <Skel className="skel-in mt-6 h-8 w-[55%]" />
      <div className="mt-8 space-y-3">{['w-full', 'w-[92%]', 'w-[80%]', 'w-[96%]', 'w-[60%]', 'w-[88%]', 'w-[70%]'].map((w, i) => <Skel key={i} className={`skel-in h-4 ${w}`} />)}</div>
    </div>
  )
}
