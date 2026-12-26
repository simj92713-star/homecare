-- Free: 3 inquiries total. PRO: 10 inquiries per Seoul calendar month. Unlimited: no cap.
-- Existing records stay readable after the limit. Only new inquiries are blocked.

create or replace function public.inquiry_usage()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_sub public.subscriptions;
  v_plan text := 'free';
  v_plan_name text := '무료';
  v_period text := 'lifetime';
  v_limit integer := 3;
  v_used integer := 0;
  v_month_start timestamptz;
  v_can_create boolean;
  v_block text := null;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;

  select * into v_sub
  from public.subscriptions
  where organization_id = v_org;

  if found and (
    v_sub.status = 'active'
    or (v_sub.status = 'cancelled' and v_sub.next_billing_at > now())
  ) then
    v_plan := v_sub.plan_id;
    if v_plan = 'unlimited' then
      v_plan_name := '무제한';
      v_period := 'unlimited';
      v_limit := null;
    else
      v_plan_name := 'PRO';
      v_period := 'month';
      v_limit := 10;
    end if;
  end if;

  if v_period = 'month' or v_period = 'unlimited' then
    v_month_start := date_trunc('month', timezone('Asia/Seoul', now())) at time zone 'Asia/Seoul';
    select count(*)::integer into v_used
    from public.inquiries
    where organization_id = v_org
      and created_at >= v_month_start;
  else
    select count(*)::integer into v_used
    from public.inquiries
    where organization_id = v_org;
  end if;

  v_can_create := v_limit is null or v_used < v_limit;

  if not v_can_create then
    if v_plan = 'pro' then
      v_block := '이번 달 문의 10건을 모두 사용했습니다. 무제한 요금제로 바꾸거나 다음 달에 다시 등록해 주세요.';
    else
      v_block := '무료 문의 3건을 모두 사용했습니다. 계속하려면 구독해 주세요.';
    end if;
  end if;

  return jsonb_build_object(
    'planId', v_plan,
    'planName', v_plan_name,
    'period', v_period,
    'used', v_used,
    'limit', v_limit,
    'remaining', case when v_limit is null then null else greatest(v_limit - v_used, 0) end,
    'canCreate', v_can_create,
    'blockMessage', v_block
  );
end;
$$;

create or replace function public.save_inquiry(
  p_inquiry_id uuid,
  p_name text,
  p_phone text,
  p_address text,
  p_source text,
  p_memo text,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_uid uuid := auth.uid();
  v_digits text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_customer_id uuid;
  v_inquiry public.inquiries%rowtype;
  v_usage jsonb;
begin
  if v_uid is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if nullif(trim(coalesce(p_name, '')), '') is null
    or length(v_digits) < 8
    or nullif(trim(coalesce(p_address, '')), '') is null then
    raise exception 'app:고객명, 전화번호, 작업 주소는 필수입니다.' using errcode = '22023';
  end if;
  if p_source not in ('카카오톡', '전화', '네이버', '소개', '기타') then
    raise exception 'app:유입 경로를 선택해 주세요.' using errcode = '22023';
  end if;

  if p_inquiry_id is null then
    perform pg_advisory_xact_lock(hashtext(v_org::text));
    v_usage := public.inquiry_usage();
    if coalesce((v_usage->>'canCreate')::boolean, false) is not true then
      raise exception 'app:%', coalesce(v_usage->>'blockMessage', '문의 등록 한도를 초과했습니다.')
        using errcode = 'P0001';
    end if;

    select id into v_customer_id
    from public.customers
    where organization_id = v_org
      and regexp_replace(phone, '[^0-9]', '', 'g') = v_digits
    limit 1;

    if v_customer_id is null then
      insert into public.customers (organization_id, name, phone, address)
      values (v_org, trim(p_name), trim(p_phone), trim(p_address))
      returning id into v_customer_id;
    else
      update public.customers
      set name = trim(p_name), phone = trim(p_phone), address = trim(p_address)
      where id = v_customer_id and organization_id = v_org;
    end if;

    insert into public.inquiries (organization_id, customer_id, source, status, memo, created_by)
    values (v_org, v_customer_id, p_source, 'new', coalesce(p_memo, ''), v_uid)
    returning * into v_inquiry;
  else
    if p_status is not null and p_status not in ('new', 'quoted', 'scheduled', 'done', 'cancelled') then
      raise exception 'app:문의 상태가 올바르지 않습니다.' using errcode = '22023';
    end if;

    select customer_id into v_customer_id
    from public.inquiries
    where id = p_inquiry_id and organization_id = v_org;
    if not found then
      raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
    end if;

    update public.customers
    set name = trim(p_name), phone = trim(p_phone), address = trim(p_address)
    where id = v_customer_id and organization_id = v_org;

    update public.inquiries
    set source = p_source,
        memo = coalesce(p_memo, ''),
        status = coalesce(p_status, status)
    where id = p_inquiry_id and organization_id = v_org
    returning * into v_inquiry;
  end if;

  return jsonb_build_object(
    'id', v_inquiry.id,
    'customerId', v_inquiry.customer_id,
    'status', v_inquiry.status
  );
end;
$$;

revoke all on function public.inquiry_usage() from public;
grant execute on function public.inquiry_usage() to authenticated;
