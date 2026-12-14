import RouteModal from '@/components/shared/RouteModal';
import { ApplicationScreen } from '@/components/internet/InternetScreens';

export const dynamic = 'force-dynamic';

// 인터넷 탭 안에서 신청하기를 누르면 페이지 이동 대신 모달로 띄운다
export default function ApplicationModal({ searchParams }: { searchParams?: Record<string, string | string[] | undefined> }) {
  return (
    <RouteModal label="인터넷 신청서">
      <ApplicationScreen searchParams={searchParams} />
    </RouteModal>
  );
}
