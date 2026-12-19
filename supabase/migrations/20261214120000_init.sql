-- Homecare MVP schema. Organization data is isolated with RLS.
-- Quote totals are recomputed here: amount = unit_price * quantity, total = subtotal + extra.

create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  business_phone text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  organization_id uuid not null references public.organizations (id),
  name text not null check (char_length(trim(name)) > 0),
  role text not null check (role in ('owner', 'staff')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  name text not null check (char_length(trim(name)) > 0),
  phone text not null,
  address text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  customer_id uuid not null references public.customers (id),
  source text not null check (source in ('카카오톡', '전화', '네이버', '소개', '기타')),
  status text not null default 'new' check (status in ('new', 'quoted', 'scheduled', 'done', 'cancelled')),
  memo text not null default '',
  created_by uuid not null references public.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.inquiry_photos (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  storage_path text not null unique,
  original_filename text not null,
  created_at timestamptz not null default now()
);

create table public.price_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  name text not null check (char_length(trim(name)) > 0),
  unit text not null check (char_length(trim(unit)) > 0),
  base_price integer not null check (base_price >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quotes (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  inquiry_id uuid not null references public.inquiries (id),
  status text not null default 'draft' check (status in ('draft', 'sent', 'accepted', 'rejected', 'expired')),
  subtotal integer not null check (subtotal >= 0),
  extra_amount integer not null check (extra_amount >= 0),
  total_amount integer not null check (total_amount = subtotal + extra_amount),
  valid_until date not null,
  memo text not null default '',
  created_by uuid not null references public.users (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.quote_items (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  quote_id uuid not null references public.quotes (id) on delete cascade,
  price_item_id uuid references public.price_items (id) on delete set null,
  item_name_snapshot text not null,
  unit_price_snapshot integer not null check (unit_price_snapshot >= 0),
  quantity integer not null check (quantity >= 1),
  amount integer not null check (amount = unit_price_snapshot * quantity)
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  inquiry_id uuid not null references public.inquiries (id),
  quote_id uuid not null references public.quotes (id),
  assigned_user_id uuid not null references public.users (id),
  start_at timestamptz not null,
  end_at timestamptz not null,
  status text not null default 'confirmed' check (status in ('confirmed', 'completed', 'cancelled')),
  completed_at timestamptz,
  follow_up_at timestamptz,
  memo text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint appointments_time_order check (end_at > start_at)
);

create index customers_org_phone_idx on public.customers (organization_id, phone);
create index inquiries_org_status_idx on public.inquiries (organization_id, status);
create index inquiries_customer_idx on public.inquiries (customer_id);
create index inquiry_photos_inquiry_idx on public.inquiry_photos (inquiry_id);
create index price_items_org_idx on public.price_items (organization_id);
create index quotes_inquiry_idx on public.quotes (inquiry_id);
create index quotes_org_status_idx on public.quotes (organization_id, status);
create index quote_items_quote_idx on public.quote_items (quote_id);
create index quote_items_price_item_idx on public.quote_items (price_item_id);
create index appointments_org_start_idx on public.appointments (organization_id, start_at);
create index appointments_assigned_idx on public.appointments (assigned_user_id, start_at);
create index users_org_idx on public.users (organization_id);

create trigger organizations_updated_at before update on public.organizations
for each row execute function public.set_updated_at();
create trigger users_updated_at before update on public.users
for each row execute function public.set_updated_at();
create trigger customers_updated_at before update on public.customers
for each row execute function public.set_updated_at();
create trigger inquiries_updated_at before update on public.inquiries
for each row execute function public.set_updated_at();
create trigger price_items_updated_at before update on public.price_items
for each row execute function public.set_updated_at();
create trigger quotes_updated_at before update on public.quotes
for each row execute function public.set_updated_at();
create trigger appointments_updated_at before update on public.appointments
for each row execute function public.set_updated_at();

create or replace function public.current_organization_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select organization_id from public.users where id = auth.uid()
$$;

create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.users where id = auth.uid()
$$;

alter table public.organizations enable row level security;
alter table public.users enable row level security;
alter table public.customers enable row level security;
alter table public.inquiries enable row level security;
alter table public.inquiry_photos enable row level security;
alter table public.price_items enable row level security;
alter table public.quotes enable row level security;
alter table public.quote_items enable row level security;
alter table public.appointments enable row level security;

create policy organizations_select on public.organizations
for select to authenticated
using (id = public.current_organization_id());

create policy users_select on public.users
for select to authenticated
using (organization_id = public.current_organization_id());

create policy customers_select on public.customers
for select to authenticated
using (organization_id = public.current_organization_id());

create policy inquiries_select on public.inquiries
for select to authenticated
using (organization_id = public.current_organization_id());

create policy inquiry_photos_select on public.inquiry_photos
for select to authenticated
using (organization_id = public.current_organization_id());

create policy price_items_select on public.price_items
for select to authenticated
using (organization_id = public.current_organization_id());

create policy quotes_select on public.quotes
for select to authenticated
using (organization_id = public.current_organization_id());

create policy quote_items_select on public.quote_items
for select to authenticated
using (organization_id = public.current_organization_id());

create policy appointments_select on public.appointments
for select to authenticated
using (organization_id = public.current_organization_id());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_org_name text;
  v_phone text;
  v_name text;
begin
  if exists (select 1 from public.users where id = new.id) then
    return new;
  end if;

  v_org_name := nullif(trim(coalesce(new.raw_user_meta_data->>'organization_name', '')), '');
  if v_org_name is null then
    v_org_name := '내 업체';
  end if;
  v_phone := coalesce(new.raw_user_meta_data->>'business_phone', '');
  v_name := nullif(trim(coalesce(new.raw_user_meta_data->>'name', '')), '');
  if v_name is null then
    v_name := split_part(new.email, '@', 1);
  end if;

  insert into public.organizations (name, business_phone)
  values (v_org_name, v_phone)
  returning id into v_org_id;

  insert into public.users (id, organization_id, name, role)
  values (new.id, v_org_id, v_name, 'owner');

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.update_organization(p_name text, p_phone text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if public.current_user_role() <> 'owner' then
    raise exception 'app:권한이 없습니다.' using errcode = '42501';
  end if;
  if nullif(trim(coalesce(p_name, '')), '') is null then
    raise exception 'app:업체명은 필수입니다.' using errcode = '22023';
  end if;

  update public.organizations
  set name = trim(p_name), business_phone = coalesce(p_phone, '')
  where id = v_org;

  return jsonb_build_object('id', v_org, 'name', trim(p_name), 'businessPhone', coalesce(p_phone, ''));
end;
$$;

create or replace function public.upsert_price_item(
  p_id uuid,
  p_name text,
  p_unit text,
  p_base_price integer,
  p_is_active boolean
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_row public.price_items%rowtype;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if public.current_user_role() <> 'owner' then
    raise exception 'app:권한이 없습니다.' using errcode = '42501';
  end if;
  if nullif(trim(coalesce(p_name, '')), '') is null or nullif(trim(coalesce(p_unit, '')), '') is null then
    raise exception 'app:항목명과 단위는 필수입니다.' using errcode = '22023';
  end if;
  if p_base_price is null or p_base_price < 0 then
    raise exception 'app:기본 가격은 0 이상의 정수여야 합니다.' using errcode = '22023';
  end if;

  if p_id is null then
    insert into public.price_items (organization_id, name, unit, base_price, is_active)
    values (v_org, trim(p_name), trim(p_unit), p_base_price, coalesce(p_is_active, true))
    returning * into v_row;
  else
    update public.price_items
    set name = trim(p_name),
        unit = trim(p_unit),
        base_price = p_base_price,
        is_active = coalesce(p_is_active, is_active)
    where id = p_id and organization_id = v_org
    returning * into v_row;
    if not found then
      raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
    end if;
  end if;

  return jsonb_build_object(
    'id', v_row.id,
    'name', v_row.name,
    'unit', v_row.unit,
    'basePrice', v_row.base_price,
    'isActive', v_row.is_active
  );
end;
$$;

create or replace function public.delete_price_item(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_referenced boolean;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if public.current_user_role() <> 'owner' then
    raise exception 'app:권한이 없습니다.' using errcode = '42501';
  end if;
  if not exists (select 1 from public.price_items where id = p_id and organization_id = v_org) then
    raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
  end if;

  select exists (
    select 1 from public.quote_items
    where price_item_id = p_id and organization_id = v_org
  ) into v_referenced;

  if v_referenced then
    update public.price_items set is_active = false where id = p_id and organization_id = v_org;
    return jsonb_build_object('deleted', false, 'deactivated', true);
  end if;

  delete from public.price_items where id = p_id and organization_id = v_org;
  return jsonb_build_object('deleted', true, 'deactivated', false);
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

create or replace function public.register_inquiry_photo(
  p_id uuid,
  p_inquiry_id uuid,
  p_storage_path text,
  p_filename text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_count integer;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if not exists (
    select 1 from public.inquiries
    where id = p_inquiry_id and organization_id = v_org
  ) then
    raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
  end if;
  if p_storage_path <> v_org::text || '/' || p_inquiry_id::text || '/' || p_id::text then
    raise exception 'app:사진 경로가 올바르지 않습니다.' using errcode = '22023';
  end if;

  select count(*) into v_count
  from public.inquiry_photos
  where inquiry_id = p_inquiry_id;

  if v_count >= 10 then
    raise exception 'app:사진은 문의당 10장까지 첨부할 수 있습니다.' using errcode = '22023';
  end if;

  insert into public.inquiry_photos (id, organization_id, inquiry_id, storage_path, original_filename)
  values (p_id, v_org, p_inquiry_id, p_storage_path, left(coalesce(p_filename, 'photo'), 200));

  return jsonb_build_object('id', p_id, 'storagePath', p_storage_path);
end;
$$;

create or replace function public.save_quote(
  p_inquiry_id uuid,
  p_quote_id uuid,
  p_items jsonb,
  p_extra_amount integer,
  p_valid_until date,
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
  v_item jsonb;
  v_price_item_id uuid;
  v_quantity integer;
  v_unit_price integer;
  v_amount integer;
  v_name text;
  v_active boolean;
  v_subtotal integer := 0;
  v_extra integer;
  v_lines jsonb := '[]'::jsonb;
  v_line jsonb;
  v_quote public.quotes%rowtype;
  v_status text;
begin
  if v_uid is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if not exists (
    select 1 from public.inquiries
    where id = p_inquiry_id and organization_id = v_org
  ) then
    raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
  end if;

  if p_quote_id is null then
    if p_extra_amount is null or p_extra_amount < 0 then
      raise exception 'app:추가 요금은 0 이상의 정수여야 합니다.' using errcode = '22023';
    end if;
    if p_valid_until is null then
      raise exception 'app:견적 유효기간은 필수입니다.' using errcode = '22023';
    end if;
    if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 then
      raise exception 'app:견적 항목을 한 개 이상 선택해 주세요.' using errcode = '22023';
    end if;
    v_extra := p_extra_amount;
    v_status := 'draft';
  else
    select * into v_quote
    from public.quotes
    where id = p_quote_id and organization_id = v_org and inquiry_id = p_inquiry_id;
    if not found then
      raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
    end if;
    if p_status is not null and p_status not in ('draft', 'sent', 'accepted', 'rejected', 'expired') then
      raise exception 'app:견적 상태가 올바르지 않습니다.' using errcode = '22023';
    end if;
    if v_quote.status = 'accepted'
      and p_status in ('draft', 'sent')
      and exists (
        select 1 from public.appointments
        where quote_id = p_quote_id and status <> 'cancelled'
      ) then
      raise exception 'app:예약이 연결된 수락 견적은 예약을 취소한 뒤에 초안으로 되돌릴 수 있습니다.' using errcode = '22023';
    end if;
    v_extra := coalesce(p_extra_amount, v_quote.extra_amount);
    if v_extra < 0 then
      raise exception 'app:추가 요금은 0 이상의 정수여야 합니다.' using errcode = '22023';
    end if;
    v_status := coalesce(p_status, v_quote.status);
    v_subtotal := v_quote.subtotal;
  end if;

  if p_items is not null then
    if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 then
      raise exception 'app:견적 항목을 한 개 이상 선택해 주세요.' using errcode = '22023';
    end if;
    v_subtotal := 0;
    for v_item in select value from jsonb_array_elements(p_items)
    loop
      if coalesce(v_item->>'quantity', '') !~ '^[0-9]+$' then
        raise exception 'app:수량은 1 이상의 정수여야 합니다.' using errcode = '22023';
      end if;
      if coalesce(v_item->>'unitPrice', '') !~ '^[0-9]+$' then
        raise exception 'app:단가는 0 이상의 정수여야 합니다.' using errcode = '22023';
      end if;
      if coalesce(v_item->>'priceItemId', '') !~* '^[0-9a-f-]{36}$' then
        raise exception 'app:단가 항목을 찾을 수 없습니다.' using errcode = 'P0002';
      end if;

      v_quantity := (v_item->>'quantity')::integer;
      v_unit_price := (v_item->>'unitPrice')::integer;
      v_price_item_id := (v_item->>'priceItemId')::uuid;
      if v_quantity < 1 then
        raise exception 'app:수량은 1 이상의 정수여야 합니다.' using errcode = '22023';
      end if;

      select name, is_active into v_name, v_active
      from public.price_items
      where id = v_price_item_id and organization_id = v_org;
      if not found then
        raise exception 'app:단가 항목을 찾을 수 없습니다.' using errcode = 'P0002';
      end if;
      if not v_active and (
        p_quote_id is null or not exists (
          select 1 from public.quote_items
          where quote_id = p_quote_id and price_item_id = v_price_item_id
        )
      ) then
        raise exception 'app:사용 중인 단가 항목만 견적에 넣을 수 있습니다.' using errcode = '22023';
      end if;

      v_amount := v_unit_price * v_quantity;
      v_subtotal := v_subtotal + v_amount;
      v_lines := v_lines || jsonb_build_array(jsonb_build_object(
        'priceItemId', v_price_item_id,
        'name', v_name,
        'unitPrice', v_unit_price,
        'quantity', v_quantity,
        'amount', v_amount
      ));
    end loop;
  end if;

  if p_quote_id is null then
    insert into public.quotes (
      organization_id, inquiry_id, status, subtotal, extra_amount, total_amount,
      valid_until, memo, created_by
    )
    values (
      v_org, p_inquiry_id, v_status, v_subtotal, v_extra, v_subtotal + v_extra,
      p_valid_until, coalesce(p_memo, ''), v_uid
    )
    returning * into v_quote;

    update public.inquiries
    set status = 'quoted'
    where id = p_inquiry_id and organization_id = v_org and status = 'new';
  else
    update public.quotes
    set status = v_status,
        subtotal = v_subtotal,
        extra_amount = v_extra,
        total_amount = v_subtotal + v_extra,
        valid_until = coalesce(p_valid_until, valid_until),
        memo = coalesce(p_memo, memo)
    where id = p_quote_id
    returning * into v_quote;

    if p_items is not null then
      delete from public.quote_items where quote_id = p_quote_id;
    end if;
  end if;

  if p_items is not null then
    for v_line in select value from jsonb_array_elements(v_lines)
    loop
      insert into public.quote_items (
        organization_id, quote_id, price_item_id, item_name_snapshot,
        unit_price_snapshot, quantity, amount
      )
      values (
        v_org,
        v_quote.id,
        (v_line->>'priceItemId')::uuid,
        v_line->>'name',
        (v_line->>'unitPrice')::integer,
        (v_line->>'quantity')::integer,
        (v_line->>'amount')::integer
      );
    end loop;
  end if;

  return jsonb_build_object('id', v_quote.id, 'totalAmount', v_quote.total_amount, 'status', v_quote.status);
end;
$$;

create or replace function public.save_appointment(
  p_appointment_id uuid,
  p_inquiry_id uuid,
  p_quote_id uuid,
  p_assigned_user_id uuid,
  p_start timestamptz,
  p_end timestamptz,
  p_memo text,
  p_status text,
  p_follow_up timestamptz
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_row public.appointments%rowtype;
  v_quote_status text;
  v_quote_inquiry uuid;
  v_active_count integer;
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;
  if p_end <= p_start then
    raise exception 'app:종료 시각은 시작 시각 이후여야 합니다.' using errcode = '22023';
  end if;
  if p_status is not null and p_status not in ('confirmed', 'completed', 'cancelled') then
    raise exception 'app:예약 상태가 올바르지 않습니다.' using errcode = '22023';
  end if;
  if not exists (
    select 1 from public.users
    where id = p_assigned_user_id and organization_id = v_org
  ) then
    raise exception 'app:같은 업체의 담당자만 지정할 수 있습니다.' using errcode = '22023';
  end if;

  if p_appointment_id is null then
    select status, inquiry_id into v_quote_status, v_quote_inquiry
    from public.quotes
    where id = p_quote_id and organization_id = v_org;
    if not found then
      raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
    end if;
    if v_quote_status <> 'accepted' or v_quote_inquiry <> p_inquiry_id then
      raise exception 'app:수락된 견적만 예약할 수 있습니다.' using errcode = '22023';
    end if;

    insert into public.appointments (
      organization_id, inquiry_id, quote_id, assigned_user_id,
      start_at, end_at, status, memo, follow_up_at
    )
    values (
      v_org, p_inquiry_id, p_quote_id, p_assigned_user_id,
      p_start, p_end, coalesce(p_status, 'confirmed'), coalesce(p_memo, ''), p_follow_up
    )
    returning * into v_row;

    update public.inquiries
    set status = 'scheduled'
    where id = p_inquiry_id and organization_id = v_org and status not in ('done', 'cancelled');
  else
    select * into v_row
    from public.appointments
    where id = p_appointment_id and organization_id = v_org;
    if not found then
      raise exception 'app:대상을 찾을 수 없습니다.' using errcode = 'P0002';
    end if;

    update public.appointments
    set assigned_user_id = p_assigned_user_id,
        start_at = p_start,
        end_at = p_end,
        status = coalesce(p_status, status),
        memo = coalesce(p_memo, memo),
        follow_up_at = p_follow_up,
        completed_at = case
          when coalesce(p_status, status) = 'completed' then coalesce(completed_at, now())
          when coalesce(p_status, status) = 'cancelled' then null
          else completed_at
        end
    where id = p_appointment_id
    returning * into v_row;

    if v_row.status = 'completed' then
      update public.inquiries
      set status = 'done'
      where id = v_row.inquiry_id and organization_id = v_org;
    elsif v_row.status = 'cancelled' then
      select count(*) into v_active_count
      from public.appointments
      where inquiry_id = v_row.inquiry_id
        and organization_id = v_org
        and status in ('confirmed', 'completed');
      if v_active_count = 0 then
        update public.inquiries
        set status = 'quoted'
        where id = v_row.inquiry_id and organization_id = v_org and status = 'scheduled';
      end if;
    end if;
  end if;

  return jsonb_build_object('id', v_row.id, 'status', v_row.status);
end;
$$;

create or replace function public.dashboard_summary()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_org uuid := public.current_organization_id();
  v_today date := (timezone('Asia/Seoul', now()))::date;
  v_start timestamptz := v_today::timestamp at time zone 'Asia/Seoul';
  v_end timestamptz := (v_today + 1)::timestamp at time zone 'Asia/Seoul';
begin
  if auth.uid() is null or v_org is null then
    raise exception 'app:로그인이 필요합니다.' using errcode = '28000';
  end if;

  return jsonb_build_object(
    'todayAppointments', coalesce((
      select jsonb_agg(to_jsonb(t) order by t."startAt")
      from (
        select
          a.id,
          a.start_at as "startAt",
          a.end_at as "endAt",
          a.status,
          c.name as "customerName",
          c.address,
          u.name as "assignedUserName"
        from public.appointments a
        join public.inquiries i on i.id = a.inquiry_id
        join public.customers c on c.id = i.customer_id
        join public.users u on u.id = a.assigned_user_id
        where a.organization_id = v_org
          and a.status in ('confirmed', 'completed')
          and a.start_at >= v_start
          and a.start_at < v_end
      ) t
    ), '[]'::jsonb),
    'pendingInquiries', jsonb_build_object(
      'count', (
        select count(*) from public.inquiries
        where organization_id = v_org and status = 'new'
      ),
      'items', coalesce((
        select jsonb_agg(to_jsonb(t) order by t."createdAt" desc)
        from (
          select
            i.id,
            i.created_at as "createdAt",
            i.source,
            c.name as "customerName",
            c.phone
          from public.inquiries i
          join public.customers c on c.id = i.customer_id
          where i.organization_id = v_org and i.status = 'new'
          order by i.created_at desc
          limit 8
        ) t
      ), '[]'::jsonb)
    ),
    'quoteCounts', (
      select jsonb_build_object(
        'draft', count(*) filter (where status = 'draft' and valid_until >= v_today),
        'sent', count(*) filter (where status = 'sent' and valid_until >= v_today),
        'accepted', count(*) filter (where status = 'accepted'),
        'rejected', count(*) filter (where status = 'rejected'),
        'expired', count(*) filter (
          where status = 'expired'
            or (status in ('draft', 'sent') and valid_until < v_today)
        )
      )
      from public.quotes
      where organization_id = v_org
    ),
    'followUps', coalesce((
      select jsonb_agg(to_jsonb(t) order by t."followUpAt")
      from (
        select
          a.id,
          a.follow_up_at as "followUpAt",
          c.name as "customerName",
          c.phone,
          c.address,
          u.name as "assignedUserName"
        from public.appointments a
        join public.inquiries i on i.id = a.inquiry_id
        join public.customers c on c.id = i.customer_id
        join public.users u on u.id = a.assigned_user_id
        where a.organization_id = v_org
          and a.status <> 'cancelled'
          and a.follow_up_at is not null
          and a.follow_up_at < v_end
      ) t
    ), '[]'::jsonb)
  );
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'inquiry-photos',
  'inquiry-photos',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

create policy inquiry_photos_read on storage.objects
for select to authenticated
using (
  bucket_id = 'inquiry-photos'
  and (storage.foldername(name))[1] = public.current_organization_id()::text
);

create policy inquiry_photos_insert on storage.objects
for insert to authenticated
with check (
  bucket_id = 'inquiry-photos'
  and (storage.foldername(name))[1] = public.current_organization_id()::text
);

create policy inquiry_photos_delete on storage.objects
for delete to authenticated
using (
  bucket_id = 'inquiry-photos'
  and (storage.foldername(name))[1] = public.current_organization_id()::text
);

revoke all on all tables in schema public from public, anon, authenticated;
grant select on all tables in schema public to authenticated;

revoke all on function public.current_organization_id() from public;
revoke all on function public.current_user_role() from public;
revoke all on function public.handle_new_user() from public;
revoke all on function public.update_organization(text, text) from public;
revoke all on function public.upsert_price_item(uuid, text, text, integer, boolean) from public;
revoke all on function public.delete_price_item(uuid) from public;
revoke all on function public.save_inquiry(uuid, text, text, text, text, text, text) from public;
revoke all on function public.register_inquiry_photo(uuid, uuid, text, text) from public;
revoke all on function public.save_quote(uuid, uuid, jsonb, integer, date, text, text) from public;
revoke all on function public.save_appointment(uuid, uuid, uuid, uuid, timestamptz, timestamptz, text, text, timestamptz) from public;
revoke all on function public.dashboard_summary() from public;

grant execute on function public.current_organization_id() to authenticated;
grant execute on function public.current_user_role() to authenticated;
grant execute on function public.update_organization(text, text) to authenticated;
grant execute on function public.upsert_price_item(uuid, text, text, integer, boolean) to authenticated;
grant execute on function public.delete_price_item(uuid) to authenticated;
grant execute on function public.save_inquiry(uuid, text, text, text, text, text, text) to authenticated;
grant execute on function public.register_inquiry_photo(uuid, uuid, text, text) to authenticated;
grant execute on function public.save_quote(uuid, uuid, jsonb, integer, date, text, text) to authenticated;
grant execute on function public.save_appointment(uuid, uuid, uuid, uuid, timestamptz, timestamptz, text, text, timestamptz) to authenticated;
grant execute on function public.dashboard_summary() to authenticated;
