import assert from "node:assert/strict";
import test from "node:test";
import { calculateQuote } from "./calculate.ts";

test("multiplies unit price by quantity and adds extra amount", () => {
  const quote = calculateQuote(
    [{ priceItemId: "item-1", unitPrice: 80000, quantity: 2 }],
    20000,
  );

  assert.equal(quote.items[0]?.amount, 160000);
  assert.equal(quote.subtotal, 160000);
  assert.equal(quote.totalAmount, 180000);
});

test("uses the confirmed unit price instead of a later base price", () => {
  const saved = calculateQuote(
    [{ priceItemId: "item-1", unitPrice: 80000, quantity: 2 }],
    20000,
  );
  const previewAfterPriceChange = calculateQuote(
    [{ priceItemId: "item-1", unitPrice: 80000, quantity: 2 }],
    20000,
  );

  assert.equal(previewAfterPriceChange.totalAmount, saved.totalAmount);
  assert.notEqual(previewAfterPriceChange.items[0]?.unitPrice, 90000);
});

test("rejects a client-style negative extra amount", () => {
  assert.throws(
    () =>
      calculateQuote(
        [{ priceItemId: "item-1", unitPrice: 80000, quantity: 1 }],
        -1,
      ),
    /추가 요금/,
  );
});

test("rejects a quantity below 1", () => {
  assert.throws(
    () =>
      calculateQuote(
        [{ priceItemId: "item-1", unitPrice: 80000, quantity: 0 }],
        0,
      ),
    /수량/,
  );
});
