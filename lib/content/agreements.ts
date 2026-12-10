import { COMPANY } from './company';

// 동의 항목의 본문(초안). 신청서·상담 폼의 "보기"와 /terms, /privacy 가 같은 내용을 쓴다.
// 수집 항목은 실제 폼이 받는 값과 맞춰 둔다. 폼에 항목을 더하거나 빼면 여기도 고친다.
//  - 상담 폼(lead): app/api/leads/route.ts
//  - 가전렌탈 신청서: app/api/electronics/applications/route.ts
//  - 인터넷 신청서: app/api/internet/applications/route.ts
// 주민등록번호 등 고유식별정보는 어느 폼에서도 받지 않는다(개인정보 보호법 제24조의2: 동의만으로는 받을 수 없다).

export type AgreementContext = 'lead' | 'electronics' | 'internet';
export type DocBlock = { h?: string; p?: string[]; rows?: [string, string][]; list?: string[] };
export type AgreementDoc = { title: string; blocks: DocBlock[] };

/** 목적을 이루지 못한 정보도 이 기간이 지나면 지운다 */
export const RETENTION_MONTHS = 72;
export const TERMS_EFFECTIVE = '2026년 12월 10일';

const RETENTION = `목적을 달성하면(상담 종료, 가입 접수·사은품 지급 완료) 지체 없이 파기합니다. 목적을 달성하지 못한 경우에도 수집한 날부터 ${RETENTION_MONTHS}개월이 지나면 삭제합니다. 다만 법령에서 보관하도록 정한 기록은 그 기간 동안 따로 보관합니다.`;

const ITEMS: Record<AgreementContext, string> = {
  lead: '휴대폰 번호, 이름(입력한 경우), 관심 서비스와 고른 상품',
  electronics:
    '가입자 유형, 이름, 생년월일, 성별, 휴대폰 번호와 통신사, 대리 연락처(입력한 경우), 이메일(입력한 경우), 설치 주소, 사은품 받을 계좌(예금주·은행·계좌번호), 자동이체 계좌(입력한 경우), 고른 상품과 요금제, 요청사항',
  internet:
    '가입자 유형, 이름, 휴대폰 번호와 통신사, 상호·사업자등록번호(사업자인 경우), 지금 쓰는 인터넷과 휴대폰 결합 여부, 설치 주소, 이메일(입력한 경우), 사은품 받을 계좌(예금주·은행·계좌번호), 요금 납부 계좌(입력한 경우), 고른 상품, 요청사항',
};

const PURPOSE: Record<AgreementContext, string> = {
  lead: '상담 연락, 조건에 맞는 혜택 안내, 신청서 링크 발송(알림톡·문자)',
  electronics: '가전렌탈 가입 신청 접수, 확인 전화(해피콜), 설치 일정 조율, 사은품 지급, 문의·민원 처리',
  internet: '인터넷 가입 신청 접수, 확인 전화(해피콜), 설치 일정 조율, 사은품 지급, 문의·민원 처리',
};

const RECIPIENT: Record<AgreementContext, string> = {
  lead: '제휴 접수 대행사, 상담한 상품의 통신사·렌탈사·카드사',
  electronics: '제휴 접수 대행사, 신청한 렌탈사(코웨이·SK매직·쿠쿠·청호나이스·교원웰스·현대렌탈·LG전자 중 고객이 고른 곳)',
  internet: '제휴 접수 대행사, 신청한 통신사(KT·SK브로드밴드·SKT·LG U+·LG헬로비전·KT스카이라이프 중 고객이 고른 곳)',
};

const REFUSE = (what: string) => `동의하지 않을 수 있습니다. 다만 동의하지 않으면 ${what}`;

function privacy(ctx: AgreementContext): AgreementDoc {
  return {
    title: '개인정보 수집 및 이용 동의',
    blocks: [
      {
        rows: [
          ['수집하는 자', `${COMPANY.name}(${COMPANY.service})`],
          ['이용 목적', PURPOSE[ctx]],
          ['수집 항목', ITEMS[ctx]],
          ['보유 기간', RETENTION],
        ],
      },
      { p: [REFUSE(ctx === 'lead' ? '상담을 신청할 수 없습니다.' : '가입 신청을 접수할 수 없습니다.')] },
      { p: ['주민등록번호, 여권번호, 운전면허번호, 외국인등록번호는 받지 않습니다.'] },
    ],
  };
}

function thirdParty(ctx: AgreementContext): AgreementDoc {
  return {
    title: '개인정보 제3자 제공 동의',
    blocks: [
      {
        rows: [
          ['제공받는 자', RECIPIENT[ctx]],
          ['제공받는 자의 이용 목적', ctx === 'lead' ? '상담 연락, 가입 조건 안내' : '가입 접수, 본인 확인과 확인 전화(해피콜), 설치, 요금 청구, 사은품 지급'],
          ['제공 항목', ITEMS[ctx]],
          ['제공받는 자의 보유 기간', '제공 목적을 달성할 때까지. 가입 계약이 맺어진 뒤에는 해당 통신사·렌탈사의 개인정보처리방침과 관계 법령에 따릅니다.'],
        ],
      },
      { p: [REFUSE(ctx === 'lead' ? '상담을 진행할 수 없습니다.' : '가입 신청을 접수처에 전달할 수 없어 접수가 되지 않습니다.')] },
    ],
  };
}

function marketing(): AgreementDoc {
  return {
    title: '마케팅 정보 수신 동의 (선택)',
    blocks: [
      {
        rows: [
          ['이용 목적', '혜택·이벤트·새 상품 안내'],
          ['이용 항목', '휴대폰 번호'],
          ['전송 방법', '문자, 카카오톡(알림톡·친구톡), 전화'],
          ['보유 기간', `동의를 철회할 때까지. 철회하지 않아도 동의한 날부터 ${RETENTION_MONTHS}개월이 지나면 삭제합니다.`],
        ],
      },
      { p: ['동의하지 않아도 상담과 가입 신청은 그대로 할 수 있습니다.', `수신 동의는 언제든 철회할 수 있습니다(${COMPANY.phone}).`] },
    ],
  };
}

function mustRead(ctx: AgreementContext): AgreementDoc {
  const common = [
    `${COMPANY.service}는 가입 신청을 받아 제휴 접수처에 전달합니다. 서비스 이용 계약은 고객과 ${ctx === 'internet' ? '통신사' : '렌탈사'} 사이에 맺어지고, 요금도 ${ctx === 'internet' ? '통신사' : '렌탈사'}에 직접 냅니다.`,
    '신청서를 낸 것만으로 계약이 맺어지지 않습니다. 확인 전화(해피콜)에서 조건을 확인하고 동의해야 접수가 끝납니다.',
    `확인 전화에서 ${ctx === 'internet' ? '통신사' : '렌탈사'} 접수에 필요한 본인 확인 정보(주민등록번호 등)를 물을 수 있습니다. ${COMPANY.service}는 주민등록번호를 받거나 보관하지 않습니다.`,
  ];
  const internet = [
    '약정은 3년입니다. 재약정, 무약정, 1~2년 약정은 접수할 수 없습니다.',
    '통신사 설치비는 첫 달 요금에 합산되어 청구됩니다.',
    '명의자, 요금 납부 계좌, 사은품 받을 계좌는 같은 사람이어야 합니다. 자동이체는 필수입니다.',
    '개통 후 1년 안에 해지, 명의 변경, 상품 하향을 하면 통신사 규정에 따라 사은품이 환수될 수 있습니다.',
    '사은품은 개통이 끝난 뒤 지급됩니다. 지급 일정은 통신사마다 달라 접수할 때 안내합니다.',
    '휴대폰 결합 할인은 설치가 끝난 뒤 통신사 고객센터에 직접 신청합니다.',
    '설치할 수 없는 지역이나 건물이면 접수가 취소될 수 있습니다.',
  ];
  const electronics = [
    '월 렌탈료와 약정 기간은 고른 요금제 기준입니다. 렌탈사 정책이 바뀌면 접수 시점의 조건으로 다시 안내합니다.',
    '렌탈사의 가입 심사 결과에 따라 접수가 거절될 수 있습니다.',
    '의무 사용 기간 안에 해지하면 렌탈사 규정에 따라 위약금이 나오고, 받은 사은품이 환수될 수 있습니다.',
    '사은품은 설치가 끝난 뒤 지급됩니다. 지급 일정은 접수할 때 안내합니다.',
    '설치 환경에 따라 추가 공사비가 들 수 있고, 설치할 수 없는 환경이면 접수가 취소될 수 있습니다.',
  ];
  return {
    title: '필독사항',
    blocks: [{ list: [...common, ...(ctx === 'internet' ? internet : ctx === 'electronics' ? electronics : [])] }],
  };
}

export const TERMS_DOC: AgreementDoc = {
  title: '이용약관',
  blocks: [
    { h: '제1조 (목적)', p: [`이 약관은 ${COMPANY.name}(이하 "회사")이 운영하는 ${COMPANY.service}(이하 "서비스")를 이용하는 조건과 절차, 회사와 이용자의 권리와 의무를 정합니다.`] },
    {
      h: '제2조 (서비스의 내용)',
      list: [
        '회사는 인터넷, 가전렌탈, 카드 상품의 조건과 혜택을 비교해 보여 주고, 이용자의 상담·가입 신청을 받아 제휴 접수처에 전달합니다.',
        '상품 이용 계약은 이용자와 해당 통신사·렌탈사·카드사(이하 "제공사") 사이에 맺어집니다. 회사는 그 계약의 당사자가 아닙니다.',
        '요금 청구와 납부, 설치, 품질, 사후 관리는 제공사가 맡습니다.',
      ],
    },
    {
      h: '제3조 (요금과 혜택의 표시)',
      list: [
        '서비스에 보이는 요금, 약정, 사은품은 제공사와 제휴 접수처의 정책에 따라 바뀔 수 있습니다.',
        '실제 조건은 확인 전화(해피콜)에서 안내한 내용으로 확정됩니다. 표시된 내용과 다르면 이용자는 불이익 없이 신청을 취소할 수 있습니다.',
      ],
    },
    {
      h: '제4조 (신청과 취소)',
      list: [
        '이용자는 정확한 정보를 입력해야 합니다. 정보가 사실과 달라 생긴 접수 지연이나 거절은 회사가 책임지지 않습니다.',
        '신청서 제출만으로 계약이 맺어지지 않습니다. 이용자는 설치(개통) 전까지 신청을 취소할 수 있습니다.',
        '설치 이후의 해지와 위약금은 제공사의 약관에 따릅니다.',
      ],
    },
    {
      h: '제5조 (사은품)',
      list: [
        '사은품은 설치(개통)가 끝나고 지급 조건을 충족하면 안내한 일정에 지급합니다.',
        '약정 기간 안의 해지, 명의 변경, 상품 하향 등 안내한 환수 사유가 생기면 받은 사은품을 돌려주어야 할 수 있습니다.',
      ],
    },
    {
      h: '제6조 (회사의 책임)',
      list: [
        '회사는 이용자의 신청 내용을 정확히 전달하고, 안내한 혜택을 약속대로 지급할 책임을 집니다.',
        '제공사의 서비스 품질, 설치, 요금 청구로 생긴 문제는 제공사가 책임집니다. 회사는 이용자가 해결할 수 있도록 돕습니다.',
      ],
    },
    { h: '제7조 (개인정보)', p: ['개인정보의 수집, 이용, 제공은 개인정보처리방침과 각 동의 내용에 따릅니다.'] },
    { h: '제8조 (분쟁의 해결)', p: ['이 약관에 없는 사항은 관계 법령에 따릅니다. 분쟁이 생기면 회사와 이용자는 먼저 협의로 해결합니다.'] },
    { p: [`시행일 ${TERMS_EFFECTIVE}`, `${COMPANY.name} · 대표 ${COMPANY.representative} · 사업자등록번호 ${COMPANY.businessNumber} · ${COMPANY.phone}`] },
  ],
};

export const PRIVACY_POLICY: AgreementDoc = {
  title: '개인정보처리방침',
  blocks: [
    { p: [`${COMPANY.name}(이하 "회사")은 ${COMPANY.service} 서비스에서 개인정보를 아래와 같이 처리합니다.`] },
    {
      h: '1. 수집 항목과 이용 목적',
      rows: [
        ['상담 신청', `${ITEMS.lead} / ${PURPOSE.lead}`],
        ['가전렌탈 신청서', `${ITEMS.electronics} / ${PURPOSE.electronics}`],
        ['인터넷 신청서', `${ITEMS.internet} / ${PURPOSE.internet}`],
        ['사이트 이용', '방문 페이지, 유입 경로, 브라우저 정보(쿠키) / 이용 통계와 서비스 개선'],
      ],
    },
    { p: ['주민등록번호, 여권번호, 운전면허번호, 외국인등록번호는 수집하지 않습니다. 만 14세 미만의 신청은 받지 않습니다.'] },
    { h: '2. 보유 기간과 파기', p: [RETENTION, '파기할 때는 데이터베이스에서 복구할 수 없게 삭제합니다.'] },
    {
      h: '3. 제3자 제공',
      p: ['가입 접수를 위해 동의를 받아 아래와 같이 제공합니다. 그 밖에는 법령에 근거가 있는 경우에만 제공합니다.'],
      rows: [
        ['제공받는 자', '제휴 접수 대행사, 이용자가 신청한 통신사·렌탈사·카드사'],
        ['목적', '상담 연락, 가입 접수, 본인 확인과 확인 전화, 설치, 요금 청구, 사은품 지급'],
        ['항목', '신청서에 입력한 정보 중 접수에 필요한 항목'],
        ['보유 기간', '제공 목적을 달성할 때까지. 계약 후에는 해당 회사의 방침과 법령에 따름'],
      ],
    },
    {
      h: '4. 처리 위탁과 국외 보관',
      p: ['서비스 운영을 위해 아래 업체에 처리를 맡기고 있습니다.'],
      rows: [
        ['Supabase Inc.', '데이터베이스 보관 · 보관 위치 싱가포르'],
        ['Vercel Inc.', '웹사이트 호스팅과 전송 처리 · 미국'],
        ['솔라피', '알림톡·문자 발송 · 국내'],
        ['Google LLC', '방문 통계(Google Analytics) · 미국'],
      ],
    },
    {
      h: '5. 이용자의 권리',
      p: [`이용자는 언제든 자신의 개인정보를 열람, 정정, 삭제하거나 처리 정지와 동의 철회를 요구할 수 있습니다. ${COMPANY.phone}로 연락하면 지체 없이 처리합니다.`],
    },
    {
      h: '6. 안전 조치',
      list: ['신청 정보는 관리자 인증을 거친 사람만 볼 수 있습니다.', '계좌번호와 생년월일은 관리 화면에서 기본으로 가려 두고, 열람한 기록을 남깁니다.', '전송 구간은 암호화(HTTPS)합니다.'],
    },
    {
      h: '7. 쿠키와 통계 도구',
      p: ['방문 통계를 위해 Google Analytics와 Vercel Web Analytics를 씁니다. 브라우저 설정에서 쿠키를 거부할 수 있습니다.'],
    },
    {
      h: '8. 개인정보 보호책임자',
      rows: [
        ['책임자', `${COMPANY.privacyOfficer} (대표)`],
        ['연락처', COMPANY.phone],
        ['주소', COMPANY.address],
      ],
      p: ['개인정보 침해 상담은 개인정보침해신고센터(국번 없이 118), 개인정보분쟁조정위원회(1833-6972)에서도 받을 수 있습니다.'],
    },
    { p: [`시행일 ${TERMS_EFFECTIVE}`] },
  ],
};

/** 동의 항목의 본문. 본문이 필요 없는 항목(만 14세 이상 확인)은 null */
export function agreementDoc(key: string, ctx: AgreementContext): AgreementDoc | null {
  switch (key) {
    case 'must_read':
      return mustRead(ctx);
    case 'terms':
      return TERMS_DOC;
    case 'privacy':
      return privacy(ctx);
    case 'third_party':
      return thirdParty(ctx);
    case 'marketing':
      return marketing();
    default:
      return null;
  }
}
