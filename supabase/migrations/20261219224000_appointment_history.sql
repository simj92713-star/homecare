-- Keep who booked each appointment and a date-based history per member.

alter table public.appointments
  add column if not exists created_by uuid references public.users (id);

update public.appointments
set created_by = assigned_user_id
where created_by is null;

alter table public.appointments
  alter column created_by set not null;

alter table public.appointments
  add column if not exists appointment_date date
  generated always as ((start_at at time zone 'Asia/Seoul')::date) stored;

create index if not exists appointments_org_date_idx
  on public.appointments (organization_id, appointment_date);

create index if not exists appointments_created_by_date_idx
  on public.appointments (created_by, appointment_date);

create table if not exists public.appointment_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id),
  appointment_id uuid not null references public.appointments (id) on delete cascade,
  user_id uuid not null references public.users (id),
  assigned_user_id uuid not null references public.users (id),
  action text not null check (action in ('created', 'updated', 'completed', 'cancelled')),
  appointment_date date not null,
  start_at timestamptz not null,
  occurred_at timestamptz not null default now()
);

create index if not exists appointment_events_org_date_idx
  on public.appointment_events (organization_id, appointment_date, occurred_at desc);

create index if not exists appointment_events_user_date_idx
  on public.appointment_events (user_id, appointment_date, occurred_at desc);

alter table public.appointment_events enable row level security;

drop policy if exists appointment_events_select on public.appointment_events;
create policy appointment_events_select on public.appointment_events
for select to authenticated
using (organization_id = public.current_organization_id());

revoke all on table public.appointment_events from public, anon, authenticated;
grant select on table public.appointment_events to authenticated;

insert into public.appointment_events (
  organization_id, appointment_id, user_id, assigned_user_id,
  action, appointment_date, start_at, occurred_at
)
select
  organization_id,
  id,
  created_by,
  assigned_user_id,
  case
    when status = 'completed' then 'completed'
    when status = 'cancelled' then 'cancelled'
    else 'created'
  end,
  appointment_date,
  start_at,
  created_at
from public.appointments a
where not exists (
  select 1
  from public.appointment_events e
  where e.appointment_id = a.id
);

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
  v_action text;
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
      organization_id, inquiry_id, quote_id, assigned_user_id, created_by,
      start_at, end_at, status, memo, follow_up_at
    )
    values (
      v_org, p_inquiry_id, p_quote_id, p_assigned_user_id, auth.uid(),
      p_start, p_end, coalesce(p_status, 'confirmed'), coalesce(p_memo, ''), p_follow_up
    )
    returning * into v_row;

    insert into public.appointment_events (
      organization_id, appointment_id, user_id, assigned_user_id,
      action, appointment_date, start_at
    )
    values (
      v_org, v_row.id, auth.uid(), v_row.assigned_user_id,
      'created', v_row.appointment_date, v_row.start_at
    );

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

    v_action := case
      when v_row.status = 'completed' then 'completed'
      when v_row.status = 'cancelled' then 'cancelled'
      else 'updated'
    end;

    insert into public.appointment_events (
      organization_id, appointment_id, user_id, assigned_user_id,
      action, appointment_date, start_at
    )
    values (
      v_org, v_row.id, auth.uid(), v_row.assigned_user_id,
      v_action, v_row.appointment_date, v_row.start_at
    );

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

revoke all on function public.save_appointment(uuid, uuid, uuid, uuid, timestamptz, timestamptz, text, text, timestamptz) from public;
grant execute on function public.save_appointment(uuid, uuid, uuid, uuid, timestamptz, timestamptz, text, text, timestamptz) to authenticated;
