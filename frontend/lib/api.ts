import { BookingStatus } from './constants';

function normalizeApiBase(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

const API_BASE = normalizeApiBase(
  process.env.NEXT_PUBLIC_API_URL || 'https://aaradhya-setu.onrender.com/api'
);

export interface StatusHistoryEntry {
  status: BookingStatus;
  at: string;
}

export interface Booking {
  _id: string;
  bookingId: string;
  devoteeName: string;
  phone: string;
  pujaName: string;
  pujaDate: string;
  amount: number;
  status: BookingStatus;
  videoUrl?: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  _id: string;
  booking: string;
  bookingId: string;
  devoteeName: string;
  phone: string;
  status: BookingStatus;
  templateKey: BookingStatus;
  message: string;
  channel: 'whatsapp_mock';
  deliveryStatus: 'sent_mock';
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StatsResponse {
  totalBookings: number;
  totalNotifications: number;
  counts: Record<BookingStatus, number>;
}

export interface CreateBookingPayload {
  devoteeName: string;
  phone: string;
  pujaName: string;
  pujaDate: string;
  amount: number;
}

export interface ListBookingsParams {
  search?: string;
  status?: BookingStatus | 'all';
  sort?: 'pujaDate' | 'amount' | 'createdAt';
  order?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface ListNotificationsParams {
  search?: string;
  status?: BookingStatus | 'all';
  page?: number;
  limit?: number;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: Record<string, string[] | undefined>;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: Record<string, string[] | undefined>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

async function request<T>(
  path: string,
  init?: RequestInit
): Promise<{ data: T; meta?: PaginationMeta }> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  const json = await res.json().catch(() => null);

  if (!res.ok) {
    const err = json?.error;
    throw new ApiError(
      res.status,
      err?.code ?? 'REQUEST_FAILED',
      err?.message ?? `Request failed with status ${res.status}`,
      err?.details
    );
  }

  return json as { data: T; meta?: PaginationMeta };
}

export async function fetchStats(): Promise<StatsResponse> {
  const res = await request<StatsResponse>('/stats');
  return res.data;
}

export async function fetchBookings(
  params: ListBookingsParams = {}
): Promise<{ data: Booking[]; meta: PaginationMeta }> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.status && params.status !== 'all') qs.set('status', params.status);
  if (params.sort) qs.set('sort', params.sort);
  if (params.order) qs.set('order', params.order);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const query = qs.toString();
  const res = await request<Booking[]>(`/bookings${query ? `?${query}` : ''}`);
  return {
    data: res.data,
    meta: res.meta ?? { page: 1, limit: 10, total: res.data.length, totalPages: 1 },
  };
}

export async function fetchBooking(id: string): Promise<Booking> {
  const res = await request<Booking>(`/bookings/${encodeURIComponent(id)}`);
  return res.data;
}

export async function createBooking(payload: CreateBookingPayload): Promise<Booking> {
  const res = await request<Booking>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function advanceBooking(
  id: string,
  targetStatus?: BookingStatus
): Promise<{ booking: Booking; notification: NotificationItem }> {
  const res = await request<{ booking: Booking; notification: NotificationItem }>(
    `/bookings/${encodeURIComponent(id)}/advance`,
    {
      method: 'POST',
      body: JSON.stringify(targetStatus ? { targetStatus } : {}),
    }
  );
  return res.data;
}

export async function fetchBookingNotifications(id: string): Promise<NotificationItem[]> {
  const res = await request<NotificationItem[]>(
    `/bookings/${encodeURIComponent(id)}/notifications`
  );
  return res.data;
}

export async function fetchNotifications(
  params: ListNotificationsParams = {}
): Promise<{ data: NotificationItem[]; meta: PaginationMeta }> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.status && params.status !== 'all') qs.set('status', params.status);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const query = qs.toString();
  const res = await request<NotificationItem[]>(`/notifications${query ? `?${query}` : ''}`);
  return {
    data: res.data,
    meta: res.meta ?? { page: 1, limit: 10, total: res.data.length, totalPages: 1 },
  };
}
