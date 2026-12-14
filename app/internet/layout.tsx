// 인터넷 탭 틀. modal 자리에는 탭 안에서 눌러 들어간 추천(비교)·신청서가 모달로 뜬다(@modal 의 가로채기 라우트).
// 주소를 직접 열거나 새로고침하면 모달이 아니라 원래 페이지가 뜬다.
export default function InternetLayout({ children, modal }: { children: React.ReactNode; modal: React.ReactNode }) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
