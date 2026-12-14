import InternetApplyForm from '@/components/internet/InternetApplyForm';
import RecommendWizard from '@/components/internet/RecommendWizard';
import { getCarriers, getInternetProducts } from '@/lib/internetApi';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

// 추천(비교)·신청서 화면의 본문. 같은 본문을 페이지(직접 주소로 들어온 경우)와
// 모달(인터넷 탭 안에서 눌러 들어온 경우, app/internet/@modal)이 함께 쓴다.

type Params = Record<string, string | string[] | undefined> | undefined;
const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

async function loadLead(leadId: string | undefined) {
  if (!leadId || !/^[0-9a-f-]{36}$/i.test(leadId)) return null;
  const { data, error } = await getSupabaseAdmin().from('leads').select('id, applicant_name, phone_number').eq('id', leadId).maybeSingle();
  if (error) {
    console.error('[internet/application] lead load failed:', error.message);
    return null;
  }
  return data as { id: string; applicant_name: string | null; phone_number: string } | null;
}

export async function RecommendScreen({ searchParams }: { searchParams: Params }) {
  const [carriers, products] = await Promise.all([getCarriers(), getInternetProducts()]);
  const consumerCarriers = carriers.filter((c) => !c.business_only);
  const consumerProducts = products.filter((p) => consumerCarriers.some((c) => c.id === p.carrier_id));
  return (
    <RecommendWizard
      carriers={consumerCarriers}
      products={consumerProducts}
      initial={{ tier: first(searchParams?.tier), tv: first(searchParams?.tv), sort: first(searchParams?.sort) }}
    />
  );
}

export async function ApplicationScreen({ searchParams }: { searchParams: Params }) {
  const [carriers, products, lead] = await Promise.all([getCarriers(), getInternetProducts(), loadLead(first(searchParams?.lead))]);
  const consumerCarriers = carriers.filter((c) => !c.business_only);
  const consumerProducts = products.filter((p) => consumerCarriers.some((c) => c.id === p.carrier_id));
  const productId = first(searchParams?.product);
  // 소호 상품 링크로 들어온 경우도 신청은 되게 그 상품만 끼워 넣는다
  const extra = productId && !consumerProducts.some((p) => p.id === productId) ? products.filter((p) => p.id === productId) : [];
  const extraCarriers = extra.map((p) => carriers.find((c) => c.id === p.carrier_id)!).filter(Boolean);
  return (
    <InternetApplyForm
      carriers={[...consumerCarriers, ...extraCarriers]}
      products={[...consumerProducts, ...extra]}
      initialProductId={productId}
      initialApplicantName={lead?.applicant_name ?? undefined}
      initialPhoneNumber={lead?.phone_number}
      leadId={lead?.id}
    />
  );
}
