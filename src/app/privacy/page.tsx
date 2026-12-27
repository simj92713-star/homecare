import type { Metadata } from "next";
import { LegalPage } from "@/components/layout/legal-page";
import { business } from "@/lib/business";

export const metadata: Metadata = {
  title: "개인정보 처리방침 · 홈케어 견적·예약",
  description: "홈케어 견적·예약이 개인정보를 수집하고 보관하는 기준입니다.",
};

const sections = [
  {
    title: "처리하는 정보",
    paragraphs: [
      "회원 가입 때 이메일, 비밀번호, 사용자명, 업체명, 업체 연락처를 받습니다. 비밀번호는 로그인 확인에만 쓰이며, 원문을 화면에 다시 보여 주지 않습니다.",
      "업체가 서비스를 쓰면서 입력한 고객 이름, 전화번호, 작업 주소, 사진, 메모, 견적, 예약 정보를 저장합니다. 이 정보는 해당 업체 구성원만 볼 수 있습니다.",
      "유료 구독을 시작하면 요금제, 결제 주기, 구독 상태, 다음 결제일을 저장합니다. 카드 번호는 토스페이먼츠가 처리하며, 이 사이트에는 카드 번호 전체를 저장하지 않습니다.",
    ],
  },
  {
    title: "이용 목적",
    paragraphs: [
      "수집한 정보는 계정 관리, 문의·견적·예약 관리, 구독 결제와 해지, 서비스 안내에 사용합니다.",
      "업체가 입력한 고객 정보는 그 업체의 현장 업무를 돕기 위해서만 처리합니다.",
    ],
  },
  {
    title: "보관과 파기",
    paragraphs: [
      "회원 정보와 업무 기록은 계정이 유지되는 동안 보관합니다. 삭제나 탈퇴를 요청하면 서비스 제공에 더 이상 필요하지 않은 정보는 지체 없이 삭제합니다.",
      "결제와 계약에 관한 기록은 관련 법령에서 정한 기간 동안 보관한 뒤 삭제합니다.",
    ],
  },
  {
    title: "처리 위탁",
    paragraphs: [
      "서비스 운영을 위해 Supabase에 계정과 업무 데이터를 저장하고, Vercel에서 사이트를 운영합니다.",
      "카드 등록과 정기 결제는 토스페이먼츠가 처리합니다.",
    ],
  },
  {
    title: "이용자의 권리",
    paragraphs: [
      "회원은 자신의 계정 정보와 업체가 저장한 업무 기록을 화면에서 확인하고 수정할 수 있습니다.",
      "개인정보 열람, 정정, 삭제, 처리 정지를 요청하려면 아래 연락처로 알려 주세요. 요청을 확인한 뒤 필요한 조치를 합니다.",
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

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow="개인정보 처리방침"
      title="개인정보 처리방침"
      effectiveDate="2026년 12월 27일"
      intro="홈케어 견적·예약이 어떤 정보를 받고, 어디에 쓰는지 안내합니다."
      sections={sections}
    />
  );
}
