import { z } from "zod";
import { inquirySources } from "@/types/domain";

const money = z.number().int("금액은 원화 정수여야 합니다.").nonnegative("금액은 0 이상이어야 합니다.");

export const inquirySchema = z.object({
  customer: z.object({
    name: z.string().trim().min(1, "고객명을 입력해 주세요."),
    phone: z
      .string()
      .trim()
      .refine((value) => value.replace(/\D/g, "").length >= 8, "전화번호를 입력해 주세요."),
    address: z.string().trim().min(1, "작업 주소를 입력해 주세요."),
  }),
  source: z.enum(inquirySources, "유입 경로를 선택해 주세요."),
  memo: z.string().optional().default(""),
  status: z.enum(["new", "quoted", "scheduled", "done", "cancelled"]).optional(),
});

export const quoteSchema = z.object({
  items: z
    .array(
      z.object({
        priceItemId: z.uuid("단가 항목을 선택해 주세요."),
        quantity: z.number().int().min(1, "수량은 1 이상의 정수여야 합니다."),
        unitPrice: money,
      }),
    )
    .min(1, "견적 항목을 한 개 이상 선택해 주세요."),
  extraAmount: money,
  validUntil: z.iso.date("견적 유효기간을 입력해 주세요."),
  memo: z.string().optional().default(""),
  status: z.enum(["draft", "sent", "accepted", "rejected", "expired"]).optional(),
});

export const appointmentSchema = z
  .object({
    inquiryId: z.uuid(),
    quoteId: z.uuid(),
    assignedUserId: z.uuid("담당자를 선택해 주세요."),
    startAt: z.iso.datetime("예약 시작 시각을 입력해 주세요."),
    endAt: z.iso.datetime("예약 종료 시각을 입력해 주세요."),
    memo: z.string().optional().default(""),
    status: z.enum(["confirmed", "completed", "cancelled"]).optional(),
    followUpAt: z.iso.datetime().nullable().optional(),
  })
  .refine((value) => new Date(value.endAt) > new Date(value.startAt), {
    path: ["endAt"],
    message: "종료 시각은 시작 시각 이후여야 합니다.",
  });

export const organizationSchema = z.object({
  name: z.string().trim().min(1, "업체명을 입력해 주세요."),
  businessPhone: z.string().trim(),
});

export const priceItemSchema = z.object({
  name: z.string().trim().min(1, "항목명을 입력해 주세요."),
  unit: z.string().trim().min(1, "단위를 입력해 주세요."),
  basePrice: money,
  isActive: z.boolean().optional(),
});
