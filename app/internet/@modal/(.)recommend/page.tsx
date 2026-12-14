import RouteModal from '@/components/shared/RouteModal';
import { RecommendScreen } from '@/components/internet/InternetScreens';

// 인터넷 탭 안에서 추천·비교로 들어가면 페이지 이동 대신 모달로 띄운다
export default function RecommendModal({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  return (
    <RouteModal label="인터넷 요금제 비교">
      <RecommendScreen searchParams={searchParams} />
    </RouteModal>
  );
}
