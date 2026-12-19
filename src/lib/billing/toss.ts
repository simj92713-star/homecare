const TOSS_API_BASE = "https://api.tosspayments.com";

export function tossCustomerKey(organizationId: string) {
  return organizationId;
}

function tossAuthHeader() {
  const secretKey = process.env.TOSS_SECRET_KEY;
  if (!secretKey) return null;
  return `Basic ${Buffer.from(`${secretKey}:`).toString("base64")}`;
}

type TossErrorBody = {
  code?: string;
  message?: string;
};

type TossBillingAuth = {
  billingKey: string;
  customerKey: string;
  cardCompany?: string;
  cardNumber?: string;
  card?: {
    issuerCode?: string;
    number?: string;
    company?: string;
  };
};

type TossPayment = {
  paymentKey: string;
  orderId: string;
  status: string;
  totalAmount: number;
  method?: string;
};

export async function issueBillingKey(authKey: string, customerKey: string) {
  const authorization = tossAuthHeader();
  if (!authorization) {
    return { error: "토스 시크릿 키가 없습니다." };
  }

  const response = await fetch(`${TOSS_API_BASE}/v1/billing/authorizations/issue`, {
    method: "POST",
    headers: {
      Authorization: authorization,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ authKey, customerKey }),
  });

  const body = (await response.json().catch(() => null)) as
    | (TossBillingAuth & TossErrorBody)
    | null;

  if (!response.ok || !body?.billingKey) {
    return {
      error: body?.message ?? "카드 등록을 완료하지 못했습니다.",
    };
  }

  return {
    billingKey: body.billingKey,
    customerKey: body.customerKey,
    cardCompany: body.cardCompany ?? body.card?.company ?? "",
    cardNumber: body.cardNumber ?? body.card?.number ?? "",
  };
}

export async function chargeBillingKey(input: {
  billingKey: string;
  customerKey: string;
  amount: number;
  orderId: string;
  orderName: string;
  customerName?: string;
  customerEmail?: string;
}) {
  const authorization = tossAuthHeader();
  if (!authorization) {
    return { error: "토스 시크릿 키가 없습니다." };
  }

  const response = await fetch(
    `${TOSS_API_BASE}/v1/billing/${encodeURIComponent(input.billingKey)}`,
    {
      method: "POST",
      headers: {
        Authorization: authorization,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        customerKey: input.customerKey,
        amount: input.amount,
        orderId: input.orderId,
        orderName: input.orderName,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
      }),
    },
  );

  const body = (await response.json().catch(() => null)) as
    | (TossPayment & TossErrorBody)
    | null;

  if (!response.ok || body?.status !== "DONE") {
    return {
      error: body?.message ?? "정기결제를 완료하지 못했습니다.",
    };
  }

  return {
    paymentKey: body.paymentKey,
    orderId: body.orderId,
    status: body.status,
    totalAmount: body.totalAmount,
    method: body.method,
  };
}
