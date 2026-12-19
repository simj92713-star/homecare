export type QuoteLineInput = {
  priceItemId: string;
  unitPrice: number;
  quantity: number;
};

export type CalculatedLine = QuoteLineInput & {
  amount: number;
};

export type CalculatedQuote = {
  items: CalculatedLine[];
  subtotal: number;
  extraAmount: number;
  totalAmount: number;
};

function assertWon(value: number, label: string) {
  if (!Number.isInteger(value) || value < 0) {
    throw new Error(`${label}은 0 이상의 정수여야 합니다.`);
  }
}

export function calculateQuote(
  lines: QuoteLineInput[],
  extraAmount: number,
): CalculatedQuote {
  if (lines.length < 1) {
    throw new Error("견적 항목을 한 개 이상 선택해 주세요.");
  }
  assertWon(extraAmount, "추가 요금");

  const items = lines.map((line) => {
    assertWon(line.unitPrice, "단가");
    if (!Number.isInteger(line.quantity) || line.quantity < 1) {
      throw new Error("수량은 1 이상의 정수여야 합니다.");
    }
    return {
      ...line,
      amount: line.unitPrice * line.quantity,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.amount, 0);
  return {
    items,
    subtotal,
    extraAmount,
    totalAmount: subtotal + extraAmount,
  };
}
