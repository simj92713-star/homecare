import type { SupabaseClient } from "@supabase/supabase-js";
import {
  appointmentEventLabels,
  appointmentStatusLabels,
  type Appointment,
  type AppointmentEvent,
  type AppointmentEventAction,
  type AppointmentLookupItem,
  type AppointmentStatus,
  type InquiryDetail,
  type InquiryListItem,
  type InquiryPhoto,
  type InquiryStatus,
  type PriceItem,
  type Quote,
  type QuoteItem,
  type QuoteStatus,
} from "@/types/domain";

function asObject<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function asArray<T>(value: T[] | T | null | undefined): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

type CustomerRow = { name: string; phone: string; address: string };
type UserRow = { id?: string; name: string };

function mapQuoteItem(row: {
  id: string;
  price_item_id: string | null;
  item_name_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  amount: number;
}): QuoteItem {
  return {
    id: row.id,
    priceItemId: row.price_item_id,
    name: row.item_name_snapshot,
    unitPrice: row.unit_price_snapshot,
    quantity: row.quantity,
    amount: row.amount,
  };
}

function mapQuote(row: {
  id: string;
  inquiry_id: string;
  status: QuoteStatus;
  subtotal: number;
  extra_amount: number;
  total_amount: number;
  valid_until: string;
  memo: string;
  created_at: string;
  quote_items?: Parameters<typeof mapQuoteItem>[0][] | null;
}): Quote {
  return {
    id: row.id,
    inquiryId: row.inquiry_id,
    status: row.status,
    subtotal: row.subtotal,
    extraAmount: row.extra_amount,
    totalAmount: row.total_amount,
    validUntil: row.valid_until,
    memo: row.memo,
    createdAt: row.created_at,
    items: asArray(row.quote_items).map(mapQuoteItem),
  };
}

const appointmentSelect = `id, inquiry_id, quote_id, assigned_user_id, created_by, appointment_date, start_at, end_at, status, completed_at, follow_up_at, memo,
       users!appointments_assigned_user_id_fkey(name),
       creator:users!appointments_created_by_fkey(name)`;

const appointmentSelectLegacy = `id, inquiry_id, quote_id, assigned_user_id, start_at, end_at, status, completed_at, follow_up_at, memo,
       users(name)`;

const appointmentListSelect =
  "id, inquiry_id, quote_id, assigned_user_id, created_by, appointment_date, start_at, end_at, status, completed_at, follow_up_at, memo, users!appointments_assigned_user_id_fkey(name), creator:users!appointments_created_by_fkey(name), inquiries(customers(name, phone, address))";
const appointmentListSelectLegacy =
  "id, inquiry_id, quote_id, assigned_user_id, start_at, end_at, status, completed_at, follow_up_at, memo, users(name), inquiries(customers(name, phone, address))";

function isMissingHistorySchema(error: { message?: string; code?: string } | null) {
  const message = error?.message ?? "";
  return (
    error?.code === "42703" ||
    error?.code === "PGRST200" ||
    error?.code === "PGRST204" ||
    message.includes("created_by") ||
    message.includes("appointment_date") ||
    message.includes("appointment_events")
  );
}

function nextDate(day: string) {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, date + 1)).toISOString().slice(0, 10);
}

function seoulDate(value: string) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
}

function mapAppointment(
  row: {
    id: string;
    inquiry_id: string;
    quote_id: string;
    assigned_user_id: string;
    created_by?: string | null;
    appointment_date?: string | null;
    start_at: string;
    end_at: string;
    status: AppointmentStatus;
    completed_at: string | null;
    follow_up_at: string | null;
    memo: string;
    users?: UserRow | UserRow[] | null;
    creator?: UserRow | UserRow[] | null;
  },
  customer?: CustomerRow | null,
): Appointment {
  return {
    id: row.id,
    inquiryId: row.inquiry_id,
    quoteId: row.quote_id,
    assignedUserId: row.assigned_user_id,
    assignedUserName: asObject(row.users)?.name ?? "",
    createdBy: row.created_by ?? row.assigned_user_id,
    createdByName: asObject(row.creator)?.name ?? asObject(row.users)?.name ?? "",
    appointmentDate: row.appointment_date ?? seoulDate(row.start_at),
    customerName: customer?.name ?? "",
    phone: customer?.phone ?? "",
    address: customer?.address ?? "",
    startAt: row.start_at,
    endAt: row.end_at,
    status: row.status,
    completedAt: row.completed_at,
    followUpAt: row.follow_up_at,
    memo: row.memo,
  };
}

export async function listPriceItems(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("price_items")
    .select("id, name, unit, base_price, is_active")
    .order("name");
  if (error) throw error;
  return (data ?? []).map(
    (row): PriceItem => ({
      id: row.id,
      name: row.name,
      unit: row.unit,
      basePrice: row.base_price,
      isActive: row.is_active,
    }),
  );
}

export async function listMembers(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("users")
    .select("id, name, role")
    .order("name");
  if (error) throw error;
  return data ?? [];
}

export async function listInquiries(
  supabase: SupabaseClient,
  filters: { search?: string; status?: string; source?: string },
) {
  let query = supabase
    .from("inquiries")
    .select(
      "id, status, source, memo, created_at, customers!inner(name, phone, address)",
    )
    .order("created_at", { ascending: false });

  if (filters.status) query = query.eq("status", filters.status);
  if (filters.source) query = query.eq("source", filters.source);
  if (filters.search) {
    const safe = filters.search.replace(/[%_,]/g, "").trim();
    if (safe) {
      query = query.or(`name.ilike.%${safe}%,phone.ilike.%${safe}%`, {
        referencedTable: "customers",
      });
    }
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((row): InquiryListItem => {
    const customer = asObject(row.customers as CustomerRow | CustomerRow[]);
    return {
      id: row.id,
      status: row.status as InquiryStatus,
      source: row.source,
      memo: row.memo,
      createdAt: row.created_at,
      customerName: customer?.name ?? "",
      phone: customer?.phone ?? "",
      address: customer?.address ?? "",
    };
  });
}

export async function getInquiry(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("inquiries")
    .select(
      `id, status, source, memo, created_at,
       customers(name, phone, address),
       inquiry_photos(id, storage_path, original_filename),
       quotes(
         id, inquiry_id, status, subtotal, extra_amount, total_amount, valid_until, memo, created_at,
         quote_items(id, price_item_id, item_name_snapshot, unit_price_snapshot, quantity, amount)
       ),
       appointments(${appointmentSelect})`,
    )
    .eq("id", id)
    .maybeSingle();

  const inquiryResult =
    error && isMissingHistorySchema(error)
      ? await supabase
          .from("inquiries")
          .select(
            `id, status, source, memo, created_at,
             customers(name, phone, address),
             inquiry_photos(id, storage_path, original_filename),
             quotes(
               id, inquiry_id, status, subtotal, extra_amount, total_amount, valid_until, memo, created_at,
               quote_items(id, price_item_id, item_name_snapshot, unit_price_snapshot, quantity, amount)
             ),
             appointments(${appointmentSelectLegacy})`,
          )
          .eq("id", id)
          .maybeSingle()
      : { data, error };

  if (inquiryResult.error) throw inquiryResult.error;
  if (!inquiryResult.data) return null;
  const inquiryRow = inquiryResult.data;

  const customer = asObject(inquiryRow.customers as CustomerRow | CustomerRow[]);
  const photos = await Promise.all(
    asArray(
      inquiryRow.inquiry_photos as {
        id: string;
        storage_path: string;
        original_filename: string;
      }[],
    ).map(async (photo): Promise<InquiryPhoto> => {
      const signed = await supabase.storage
        .from("inquiry-photos")
        .createSignedUrl(photo.storage_path, 600);
      return {
        id: photo.id,
        storagePath: photo.storage_path,
        originalFilename: photo.original_filename,
        signedUrl: signed.data?.signedUrl ?? null,
      };
    }),
  );

  const detail: InquiryDetail = {
    id: inquiryRow.id,
    status: inquiryRow.status as InquiryStatus,
    source: inquiryRow.source,
    memo: inquiryRow.memo,
    createdAt: inquiryRow.created_at,
    customerName: customer?.name ?? "",
    phone: customer?.phone ?? "",
    address: customer?.address ?? "",
    photos,
    quotes: asArray(inquiryRow.quotes).map((quote) =>
      mapQuote(quote as Parameters<typeof mapQuote>[0]),
    ),
    appointments: asArray(inquiryRow.appointments).map((appointment) =>
      mapAppointment(appointment as Parameters<typeof mapAppointment>[0], customer),
    ),
  };
  return detail;
}

export async function getQuote(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase
    .from("quotes")
    .select(
      `id, inquiry_id, status, subtotal, extra_amount, total_amount, valid_until, memo, created_at,
       quote_items(id, price_item_id, item_name_snapshot, unit_price_snapshot, quantity, amount),
       inquiries(customers(name, phone, address))`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const inquiry = asObject(
    data.inquiries as
      | { customers: CustomerRow | CustomerRow[] | null }
      | { customers: CustomerRow | CustomerRow[] | null }[]
      | null,
  );
  const customer = asObject(inquiry?.customers ?? null);
  return {
    quote: mapQuote(data as Parameters<typeof mapQuote>[0]),
    customer,
  };
}

export async function listAppointments(
  supabase: SupabaseClient,
  filters: { from?: string; to?: string; status?: string; assignedUserId?: string },
) {
  const applyFilters = <T extends { gte: Function; lt: Function; eq: Function }>(query: T) => {
    let next = query;
    if (filters.from) next = next.gte("start_at", filters.from) as T;
    if (filters.to) next = next.lt("start_at", filters.to) as T;
    if (filters.status) next = next.eq("status", filters.status) as T;
    if (filters.assignedUserId) next = next.eq("assigned_user_id", filters.assignedUserId) as T;
    return next;
  };

  const primary = await applyFilters(
    supabase.from("appointments").select(appointmentListSelect).order("start_at"),
  );
  let data: unknown = primary.data;
  let error = primary.error;
  if (error && isMissingHistorySchema(error)) {
    const legacy = await applyFilters(
      supabase.from("appointments").select(appointmentListSelectLegacy).order("start_at"),
    );
    data = legacy.data;
    error = legacy.error;
  }
  if (error) throw error;

  return ((data ?? []) as Array<Record<string, unknown>>).map(mapAppointmentListRow);
}

function mapAppointmentListRow(row: Record<string, unknown>): Appointment {
  const inquiry = asObject(
    row.inquiries as
      | { customers: CustomerRow | CustomerRow[] | null }
      | { customers: CustomerRow | CustomerRow[] | null }[]
      | null,
  );
  return mapAppointment(
    row as Parameters<typeof mapAppointment>[0],
    asObject(inquiry?.customers ?? null),
  );
}

export async function getAppointment(supabase: SupabaseClient, id: string) {
  const primary = await supabase
    .from("appointments")
    .select(appointmentListSelect)
    .eq("id", id)
    .maybeSingle();
  let data: unknown = primary.data;
  let error = primary.error;
  if (error && isMissingHistorySchema(error)) {
    const legacy = await supabase
      .from("appointments")
      .select(appointmentListSelectLegacy)
      .eq("id", id)
      .maybeSingle();
    data = legacy.data;
    error = legacy.error;
  }
  if (error) throw error;
  if (!data) return null;
  return mapAppointmentListRow(data as Record<string, unknown>);
}

export async function listAppointmentEvents(
  supabase: SupabaseClient,
  filters: { userId?: string; fromDate?: string; toDate?: string } = {},
) {
  let query = supabase
    .from("appointment_events")
    .select(
      `id, appointment_id, user_id, assigned_user_id, action, appointment_date, start_at, occurred_at,
       users!appointment_events_user_id_fkey(name),
       assignee:users!appointment_events_assigned_user_id_fkey(name),
       appointments(inquiries(customers(name, phone, address)))`,
    )
    .order("appointment_date", { ascending: false })
    .order("occurred_at", { ascending: false });

  if (filters.userId) query = query.eq("user_id", filters.userId);
  if (filters.fromDate) query = query.gte("appointment_date", filters.fromDate);
  if (filters.toDate) query = query.lte("appointment_date", filters.toDate);

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []).map((row) => {
    const appointment = asObject(
      row.appointments as
        | { inquiries: { customers: CustomerRow | CustomerRow[] | null } | { customers: CustomerRow | CustomerRow[] | null }[] | null }
        | { inquiries: { customers: CustomerRow | CustomerRow[] | null } | { customers: CustomerRow | CustomerRow[] | null }[] | null }[]
        | null,
    );
    const inquiry = asObject(appointment?.inquiries ?? null);
    const customer = asObject(inquiry?.customers ?? null);
    return {
      id: row.id,
      appointmentId: row.appointment_id,
      userId: row.user_id,
      userName: asObject(row.users as UserRow | UserRow[] | null)?.name ?? "",
      assignedUserName: asObject(row.assignee as UserRow | UserRow[] | null)?.name ?? "",
      action: row.action as AppointmentEventAction,
      appointmentDate: row.appointment_date,
      startAt: row.start_at,
      occurredAt: row.occurred_at,
      customerName: customer?.name ?? "",
      phone: customer?.phone ?? "",
      address: customer?.address ?? "",
    } satisfies AppointmentEvent;
  });
}

export async function listAppointmentLookup(
  supabase: SupabaseClient,
  filters: { userId?: string; fromDate?: string; toDate?: string; search?: string },
) {
  const search = filters.search?.replace(/[%_,]/g, "").trim().toLowerCase() ?? "";
  const matchesSearch = (item: { customerName: string; phone: string; address: string }) => {
    if (!search) return true;
    return [item.customerName, item.phone, item.address].some((value) =>
      value.toLowerCase().includes(search),
    );
  };

  try {
    const events = await listAppointmentEvents(supabase, filters);
    return {
      source: "history" as const,
      items: events
        .map(
          (event): AppointmentLookupItem => ({
            id: event.id,
            appointmentId: event.appointmentId,
            userId: event.userId,
            userName: event.userName,
            assignedUserName: event.assignedUserName,
            actionLabel: appointmentEventLabels[event.action],
            appointmentDate: event.appointmentDate,
            startAt: event.startAt,
            occurredAt: event.occurredAt,
            customerName: event.customerName,
            phone: event.phone,
            address: event.address,
            statusLabel: appointmentEventLabels[event.action],
          }),
        )
        .filter(matchesSearch),
    };
  } catch (error) {
    if (!isMissingHistorySchema(error as { message?: string; code?: string })) {
      throw error;
    }
  }

  const from = filters.fromDate
    ? new Date(`${filters.fromDate}T00:00:00+09:00`).toISOString()
    : undefined;
  const to = filters.toDate
    ? new Date(`${nextDate(filters.toDate)}T00:00:00+09:00`).toISOString()
    : undefined;

  const appointments = await listAppointments(supabase, {
    from,
    to,
    assignedUserId: filters.userId,
  });

  return {
    source: "appointments" as const,
    items: appointments
      .map(
        (appointment): AppointmentLookupItem => ({
          id: appointment.id,
          appointmentId: appointment.id,
          userId: appointment.createdBy,
          userName: appointment.createdByName || appointment.assignedUserName,
          assignedUserName: appointment.assignedUserName,
          actionLabel: appointmentStatusLabels[appointment.status],
          appointmentDate: appointment.appointmentDate,
          startAt: appointment.startAt,
          occurredAt: appointment.startAt,
          customerName: appointment.customerName,
          phone: appointment.phone,
          address: appointment.address,
          statusLabel: appointmentStatusLabels[appointment.status],
        }),
      )
      .filter(matchesSearch),
  };
}

export async function getDashboard(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("dashboard_summary");
  if (error) throw error;
  return data as {
    todayAppointments: {
      id: string;
      startAt: string;
      endAt: string;
      status: AppointmentStatus;
      customerName: string;
      address: string;
      assignedUserName: string;
    }[];
    pendingInquiries: {
      count: number;
      items: {
        id: string;
        createdAt: string;
        source: string;
        customerName: string;
        phone: string;
      }[];
    };
    quoteCounts: Record<QuoteStatus, number>;
    followUps: {
      id: string;
      followUpAt: string;
      customerName: string;
      phone: string;
      address: string;
      assignedUserName: string;
    }[];
  };
}
