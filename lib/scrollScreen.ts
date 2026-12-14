// 단계가 바뀔 때 화면을 맨 위로 올린다. 신청서·추천은 창(데스크톱 틀·모달) 안에서 스크롤되기도 해서
// 창의 스크롤 영역(data-scroll-root)이 있으면 그쪽을, 없으면 문서를 올린다.
export function scrollScreenTop() {
  const roots = document.querySelectorAll<HTMLElement>('[data-scroll-root]');
  roots.forEach((el) => el.scrollTo({ top: 0 }));
  window.scrollTo({ top: 0 });
}
