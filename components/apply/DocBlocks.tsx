import type { AgreementDoc } from '@/lib/content/agreements';

// 약관·동의 본문 렌더러. 바텀시트와 /terms, /privacy 페이지가 같이 쓴다.
export default function DocBlocks({ doc }: { doc: AgreementDoc }) {
  return (
    <div className="space-y-5 text-[14px] leading-relaxed text-[#4e5968]">
      {doc.blocks.map((b, i) => (
        <section key={i}>
          {b.h && <h3 className="mb-1.5 text-[15px] font-semibold text-[#333d4b]">{b.h}</h3>}
          {b.p?.map((t, j) => (
            <p key={j} className={j > 0 ? 'mt-1.5' : ''}>{t}</p>
          ))}
          {b.rows && (
            <dl className={`${b.p ? 'mt-2.5 ' : ''}divide-y divide-[#e5e8eb] border-y border-[#e5e8eb]`}>
              {b.rows.map(([k, v]) => (
                <div key={k} className="py-2.5 sm:flex sm:gap-4">
                  <dt className="sm:w-[132px] sm:shrink-0 text-[13px] font-semibold text-[#333d4b]">{k}</dt>
                  <dd className="mt-0.5 sm:mt-0">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {b.list && (
            <ul className={`${b.p ? 'mt-2 ' : ''}space-y-1.5`}>
              {b.list.map((t, j) => (
                <li key={j} className="flex gap-2">
                  <span className="mt-[9px] w-1 h-1 rounded-full bg-[#b0b8c1] shrink-0" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
