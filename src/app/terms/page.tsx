import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "이용약관 · 홈케어 견적·예약",
  description: "홈케어 견적·예약 서비스 이용 기준입니다.",
};

const sections = [
  {
    title: "서비스",
    paragraphs: [
      `${business.legalName}는 에어컨 청소·설치 업체가 문의, 견적, 예약을 관리할 수 있는 ${business.serviceName}를 제공합니다.`,
      "무료 요금제는 새 문의 3건까지 등록할 수 있습니다. PRO는 서울 시간 기준 한 달에 새 문의 10건까지, 무제한은 문의 등록 횟수 제한이 없습니다. 견적과 예약은 문의 횟수에 포함되지 않습니다.",
    ],
  },
  {
    title: "계정",
    paragraphs: [
      "회원은 정확한 정보로 가입하고, 계정과 비밀번호를 직접 관리해야 합니다.",
      "업체 대표 계정은 업체 정보와 구독 결제를 관리할 수 있습니다.",
    ],
  },
  {
    title: "요금과 해지",
    paragraphs: [
      "PRO는 월 19,900원, 무제한은 월 49,000원입니다. 연간 결제는 같은 요금의 10개월분입니다.",
      "해지하면 다음 자동 결제는 청구되지 않고, 이미 결제한 기간까지 유료 기능을 이용할 수 있습니다. 자세한 환불 기준은 환불 정책에서 확인할 수 있습니다.",
    ],
  },
  {
    title: "업체가 입력한 정보",
    paragraphs: [
      "업체가 입력한 고객 이름, 전화번호, 주소, 사진은 해당 업체의 업무 기록입니다. 업체는 고객 정보를 적법하게 수집하고 관리해야 합니다.",
      "다른 업체의 기록에 접근하거나, 서비스를 원래 목적과 다르게 이용해서는 안 됩니다.",
    ],
  },
  {
    title: "서비스 변경",
    paragraphs: [
      "서비스 내용이나 요금이 바뀌면 사이트에 안내합니다. 유료 구독 중인 회원에게 불리한 변경은 적용 전에 알립니다.",
    ],
  },
  {
    title: "문의",
    paragraphs: [
      `${business.legalName} 대표자 ${business.representative}`,
      business.address,
      business.phone
        ? `전화 ${business.phone}`
        : "전화 연락처는 확인되는 대로 이 페이지에 표시합니다.",
    ],
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      eyebrow="이용약관"
      title="이용약관"
      effectiveDate="2026년 12월 27일"
      intro="서비스를 이용하기 전에 계정, 요금, 해지 기준을 확인할 수 있습니다."
      sections={sections}
    />
  );
}
