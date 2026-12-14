-- 공개 블로그(/guide)용: 검색 결과에 보일 요약문과 최초 공개 시각
alter table guides add column if not exists description text;
alter table guides add column if not exists published_at timestamptz;
create index if not exists guides_published_idx on guides (published_at desc) where is_published;
