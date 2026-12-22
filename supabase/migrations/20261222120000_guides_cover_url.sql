-- 콘텐츠 커버 이미지(목록 썸네일·공유 카드·검색 미리보기). 없으면 본문 첫 이미지를 쓴다
alter table guides add column if not exists cover_url text;
