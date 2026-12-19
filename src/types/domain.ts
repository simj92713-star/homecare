export const inquirySources = ["카카오톡", "전화", "네이버", "소개", "기타"] as const;

export const inquiryStatusLabels = {
  new: "처리 대기",
  quoted: "견적 있음",
  scheduled: "예약 연결",
  done: "종료",
  cancelled: "취소",
} as const;

export const quoteStatusLabels = {
  draft: "초안",
  sent: "발송",
  accepted: "수락",
  rejected: "거절",
  expired: "만료",
} as const;

export const appointmentStatusLabels = {
  confirmed: "예약 확정",
  completed: "작업 완료",
  cancelled: "취소",
} as const;

export type InquiryStatus = keyof typeof inquiryStatusLabels;
export type QuoteStatus = keyof typeof quoteStatusLabels;
export type AppointmentStatus = keyof typeof appointmentStatusLabels;
export type UserRole = "owner" | "staff";

export type Profile = {
  id: string;
  organizationId: string;
  name: string;
  role: UserRole;
  organizationName: string;
  businessPhone: string;
};

export type PriceItem = {
  id: string;
  name: string;
  unit: string;
  basePrice: number;
  isActive: boolean;
};

export type InquiryListItem = {
  id: string;
  status: InquiryStatus;
  source: string;
  memo: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
};

export type QuoteItem = {
  id: string;
  priceItemId: string | null;
  name: string;
  unitPrice: number;
  quantity: number;
  amount: number;
};

export type Quote = {
  id: string;
  inquiryId: string;
  status: QuoteStatus;
  subtotal: number;
  extraAmount: number;
  totalAmount: number;
  validUntil: string;
  memo: string;
  createdAt: string;
  items: QuoteItem[];
};

export type Appointment = {
  id: string;
  inquiryId: string;
  quoteId: string;
  assignedUserId: string;
  assignedUserName: string;
  createdBy: string;
  createdByName: string;
  appointmentDate: string;
  customerName: string;
  phone: string;
  address: string;
  startAt: string;
  endAt: string;
  status: AppointmentStatus;
  completedAt: string | null;
  followUpAt: string | null;
  memo: string;
};

export type AppointmentEventAction = "created" | "updated" | "completed" | "cancelled";

export const appointmentEventLabels = {
  created: "예약 등록",
  updated: "예약 수정",
  completed: "작업 완료",
  cancelled: "예약 취소",
} as const;

export type AppointmentEvent = {
  id: string;
  appointmentId: string;
  userId: string;
  userName: string;
  assignedUserName: string;
  action: AppointmentEventAction;
  appointmentDate: string;
  startAt: string;
  occurredAt: string;
  customerName: string;
  phone: string;
  address: string;
};

export type AppointmentLookupItem = {
  id: string;
  appointmentId: string;
  userId: string;
  userName: string;
  assignedUserName: string;
  actionLabel: string;
  appointmentDate: string;
  startAt: string;
  occurredAt: string;
  customerName: string;
  phone: string;
  address: string;
  statusLabel: string;
};

export type InquiryPhoto = {
  id: string;
  storagePath: string;
  originalFilename: string;
  signedUrl: string | null;
};

export type InquiryDetail = InquiryListItem & {
  photos: InquiryPhoto[];
  quotes: Quote[];
  appointments: Appointment[];
};

export function displayQuoteStatus(quote: Pick<Quote, "status" | "validUntil">) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  if (
    (quote.status === "draft" || quote.status === "sent") &&
    quote.validUntil < today
  ) {
    return "expired" as const;
  }
  return quote.status;
}
