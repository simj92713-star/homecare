import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const sql = readFileSync(
  new URL("../../../supabase/migrations/20261214120000_init.sql", import.meta.url),
  "utf8",
);
const historySql = readFileSync(
  new URL("../../../supabase/migrations/20261219224000_appointment_history.sql", import.meta.url),
  "utf8",
);

const tables = [
  "organizations",
  "users",
  "customers",
  "inquiries",
  "inquiry_photos",
  "price_items",
  "quotes",
  "quote_items",
  "appointments",
];

test("enables row level security on every organization table", () => {
  for (const table of tables) {
    assert.match(
      sql,
      new RegExp(`alter table public.${table} enable row level security`),
    );
  }
});

test("stores quote math as integer unit price times quantity", () => {
  assert.match(sql, /v_unit_price \* v_quantity/);
  assert.match(sql, /v_subtotal \+ v_extra/);
  assert.match(sql, /total_amount = subtotal \+ extra_amount/);
  assert.match(sql, /amount = unit_price_snapshot \* quantity/);
});

test("stores appointment history by member and date", () => {
  assert.match(historySql, /created_by uuid references public.users/);
  assert.match(historySql, /appointment_date date/);
  assert.match(historySql, /create table if not exists public.appointment_events/);
  assert.match(historySql, /appointment_events_user_date_idx/);
});

test("does not grant table writes to signed-in users", () => {
  assert.match(
    sql,
    /revoke all on all tables in schema public from public, anon, authenticated/,
  );
  assert.match(sql, /grant select on all tables in schema public to authenticated/);
});
