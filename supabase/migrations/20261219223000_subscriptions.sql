-- Recurring subscription state. Billing keys stay server-side through RPCs.

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null unique references public.organizations (id),
  plan_id text not null check (plan_id in ('pro', 'unlimited')),
  period text not null check (period in ('monthly', 'yearly')),
  status text not null check (status in ('active', 'cancelled', 'past_due')),
  customer_key text not null,
  billing_key text not null,
  card_company text not null default '',
  card_number text not null default '',
  amount integer not null check (amount >= 0),
  current_period_start timestamptz not null default now(),
  next_billing_at timestamptz not null,
  last_order_id text,
  last_payment_key text,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger subscriptions_updated_at before update on public.subscriptions
for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;

revoke all on table public.subscriptions from public, anon, authenticated;

create or replace function public.subscription_public_json(p_row public.subscriptions)
returns jsonb
language sql
stable
as $$
  select jsonb_build_object(
    'planId', p_row.plan_id,
    'period', p_row.period,
    'status', p_row.status,
    'amount', p_row.amount,
    'cardCompany', p_row.card_company,
    'cardNumber', p_row.card_number,
    'nextBillingAt', p_row.next_billing_at,
    'cancelledAt', p_row.cancelled_at
  );
$$;

create or replace function public.get_subscription()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_row public.subscriptions;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;

  select * into v_row
  from public.subscriptions
  where organization_id = v_org;

  if not found then
    return null;
  end if;

  return public.subscription_public_json(v_row);
end;
$$;

create or replace function public.get_subscription_billing()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_row public.subscriptions;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if public.current_user_role() <> 'owner' then
    raise exception 'app:권한이 없습니다.' using errcode = '42501';
  end if;

  select * into v_row
  from public.subscriptions
  where organization_id = v_org;

  if not found then
    return null;
  end if;

  return jsonb_build_object(
    'planId', v_row.plan_id,
    'period', v_row.period,
    'status', v_row.status,
    'amount', v_row.amount,
    'customerKey', v_row.customer_key,
    'billingKey', v_row.billing_key,
    'cardCompany', v_row.card_company,
    'cardNumber', v_row.card_number,
    'nextBillingAt', v_row.next_billing_at
  );
end;
$$;

create or replace function public.save_subscription(
  p_plan_id text,
  p_period text,
  p_status text,
  p_customer_key text,
  p_billing_key text,
  p_card_company text,
  p_card_number text,
  p_amount integer,
  p_next_billing_at timestamptz,
  p_last_order_id text,
  p_last_payment_key text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_row public.subscriptions;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if public.current_user_role() <> 'owner' then
    raise exception 'app:권한이 없습니다.' using errcode = '42501';
  end if;
  if p_plan_id not in ('pro', 'unlimited') or p_period not in ('monthly', 'yearly') then
    raise exception 'app:요금제를 확인해 주세요.' using errcode = '22023';
  end if;
  if p_status not in ('active', 'cancelled', 'past_due') then
    raise exception 'app:구독 상태를 확인해 주세요.' using errcode = '22023';
  end if;
  if nullif(trim(coalesce(p_customer_key, '')), '') is null
     or nullif(trim(coalesce(p_billing_key, '')), '') is null then
    raise exception 'app:결제 수단 정보가 없습니다.' using errcode = '22023';
  end if;

  insert into public.subscriptions (
    organization_id, plan_id, period, status, customer_key, billing_key,
    card_company, card_number, amount, current_period_start, next_billing_at,
    last_order_id, last_payment_key, cancelled_at
  )
  values (
    v_org, p_plan_id, p_period, p_status, trim(p_customer_key), trim(p_billing_key),
    coalesce(p_card_company, ''), coalesce(p_card_number, ''), p_amount, now(),
    p_next_billing_at, p_last_order_id, p_last_payment_key,
    case when p_status = 'cancelled' then now() else null end
  )
  on conflict (organization_id) do update
  set plan_id = excluded.plan_id,
      period = excluded.period,
      status = excluded.status,
      customer_key = excluded.customer_key,
      billing_key = excluded.billing_key,
      card_company = excluded.card_company,
      card_number = excluded.card_number,
      amount = excluded.amount,
      current_period_start = now(),
      next_billing_at = excluded.next_billing_at,
      last_order_id = excluded.last_order_id,
      last_payment_key = excluded.last_payment_key,
      cancelled_at = excluded.cancelled_at
  returning * into v_row;

  return public.subscription_public_json(v_row);
end;
$$;

create or replace function public.cancel_subscription()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_row public.subscriptions;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if public.current_user_role() <> 'owner' then
    raise exception 'app:권한이 없습니다.' using errcode = '42501';
  end if;

  update public.subscriptions
  set status = 'cancelled', cancelled_at = now()
  where organization_id = v_org
  returning * into v_row;

  if not found then
    raise exception 'app:구독 정보를 찾을 수 없습니다.' using errcode = 'P0002';
  end if;

  return public.subscription_public_json(v_row);
end;
$$;

revoke all on function public.subscription_public_json(public.subscriptions) from public;
revoke all on function public.get_subscription() from public;
revoke all on function public.get_subscription_billing() from public;
revoke all on function public.save_subscription(text, text, text, text, text, text, text, integer, timestamptz, text, text) from public;
revoke all on function public.cancel_subscription() from public;

grant execute on function public.get_subscription() to authenticated;
grant execute on function public.get_subscription_billing() to authenticated;
grant execute on function public.save_subscription(text, text, text, text, text, text, text, integer, timestamptz, text, text) to authenticated;
grant execute on function public.cancel_subscription() to authenticated;
