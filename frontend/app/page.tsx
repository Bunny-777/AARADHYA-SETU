'use client';

import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { BookingsTable, SortOption } from '@/components/BookingsTable';
import { NewBookingModal } from '@/components/NewBookingModal';
import { StatCardsSkeleton } from '@/components/Skeleton';
import { StatCard } from '@/components/StatCard';
import { Toast, ToastState } from '@/components/Toast';
import {
  Booking,
  PaginationMeta,
  StatsResponse,
  fetchBookings,
  fetchStats,
} from '@/lib/api';
import {
  BOOKING_STATUSES,
  BookingStatus,
  STATUS_META,
  formatHeaderDate,
} from '@/lib/constants';

const PAGE_LIMIT = 5;

export default function DashboardPage() {
  const [stats, setStats] = useState<StatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [bookingsError, setBookingsError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'all'>('all');
  const [sortValue, setSortValue] = useState<SortOption>('createdAt:desc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [headerDateLabel, setHeaderDateLabel] = useState('');

  useEffect(() => {
    setHeaderDateLabel(formatHeaderDate(new Date()));
  }, []);

  // Debounce search input by 300ms
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadStats = useCallback(async () => {
    try {
      const data = await fetchStats();
      setStats(data);
    } catch {
      // Non-fatal; table error banner surfaces connectivity issues
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadBookings = useCallback(async () => {
    setBookingsLoading(true);
    setBookingsError(null);
    const [sortField, sortOrder] = sortValue.split(':') as [
      'pujaDate' | 'amount' | 'createdAt',
      'asc' | 'desc',
    ];

    try {
      const res = await fetchBookings({
        search: debouncedSearch,
        status: statusFilter,
        sort: sortField,
        order: sortOrder,
        page,
        limit: PAGE_LIMIT,
      });
      setBookings(res.data);
      setMeta(res.meta);
    } catch (err) {
      setBookingsError(err instanceof Error ? err.message : 'Could not fetch bookings.');
    } finally {
      setBookingsLoading(false);
    }
  }, [debouncedSearch, statusFilter, sortValue, page]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  function handleStatusChange(next: BookingStatus | 'all') {
    setStatusFilter(next);
    setPage(1);
  }

  function handleSortChange(next: SortOption) {
    setSortValue(next);
    setPage(1);
  }

  function handleResetFilters() {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('all');
    setSortValue('createdAt:desc');
    setPage(1);
    void loadBookings();
  }

  function handleBookingCreated(booking: Booking) {
    setModalOpen(false);
    setPage(1);
    void loadStats();
    void loadBookings();
    window.dispatchEvent(new Event('pujaflow:stats-updated'));
    setToast({
      message: `Booking ${booking.bookingId} created. Confirmation sent to ${booking.devoteeName}`,
      variant: 'success',
    });
  }

  const totalCount = stats?.totalBookings ?? meta.total;
  const counts = stats?.counts ?? {
    booking_confirmed: 0,
    puja_started: 0,
    puja_completed: 0,
    video_available: 0,
  };

  return (
    <main className="flex-1 min-w-0">
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Mobile Top Brand Bar */}
      <div className="md:hidden px-4 pt-4 pb-2 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-saffron-tint flex items-center justify-center text-saffron shrink-0">
            <svg
              className="w-4 h-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3c1.8 2.4 2.5 4.6 2.5 6.5a2.5 2.5 0 1 1-5 0C9.5 7.6 10.2 5.4 12 3Z" />
              <path d="M5 13c0 4 3.1 7 7 7s7-3 7-7c-2.2 0-4.2.9-5.5 2.4L12 17l-1.5-1.6C9.2 13.9 7.2 13 5 13Z" />
              <path d="M8 20h8" />
            </svg>
          </div>
          <span className="font-headline text-title-md text-charcoal">Puja Flow</span>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-saffron-btn hover:bg-saffron-btn-hover text-pure-white font-label text-label-md transition-colors duration-state-change"
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          <span>New Booking</span>
        </button>
      </div>

      {/* Faint Saffron Glow Header */}
      <header className="saffron-header-glow px-4 pt-3 pb-4 md:px-page-margin md:pt-gutter-xl md:pb-gutter-lg">
        <div className="max-w-[1120px] mx-auto flex items-center justify-between gap-gutter-md">
          <div>
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-charcoal">
              Namaste, Admin
            </h1>
            <p className="font-body text-body-sm md:text-body-md text-secondary-text mt-0.5 md:mt-1">
              {headerDateLabel ? `${headerDateLabel} · ` : ''}
              <span className="md:hidden">{totalCount} bookings</span>
              <span className="hidden md:inline">{totalCount} active puja bookings</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="hidden md:inline-flex items-center justify-center gap-gutter-sm px-5 py-2.5 rounded-md bg-saffron-btn hover:bg-saffron-btn-hover text-pure-white font-label text-label-lg transition-colors duration-state-change focus:outline-none focus:ring-2 focus:ring-saffron/30 shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>New Booking</span>
          </button>
        </div>
      </header>

      <div className="px-4 pb-6 md:px-page-margin md:pb-gutter-xl">
        <div className="max-w-[1120px] mx-auto flex flex-col gap-4 md:gap-gutter-lg">
          {/* Row of 4 Stat Cards */}
          {statsLoading ? (
            <StatCardsSkeleton />
          ) : (
            <section
              aria-label="Workflow stage counts"
              className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-gutter-md items-stretch"
            >
              {BOOKING_STATUSES.map((s) => (
                <StatCard
                  key={s}
                  status={s}
                  count={counts[s]}
                  active={statusFilter === s}
                  onClick={() => handleStatusChange(statusFilter === s ? 'all' : s)}
                />
              ))}
            </section>
          )}

          {/* Responsive Pipeline Strip */}
          <section
            aria-label="Booking pipeline overview"
            className="bg-pure-white border border-card-border rounded-lg px-3.5 py-2.5 md:px-gutter-lg md:py-3.5 shadow-[0_1px_3px_rgba(42,47,54,0.04)] flex items-center justify-between gap-2 md:gap-gutter-md"
          >
            <div className="hidden md:flex items-center gap-2 shrink-0">
              <span className="font-label text-label-md text-secondary-text">Pipeline</span>
            </div>

            {/* Mobile Compact Strip */}
            <div className="md:hidden w-full flex items-center justify-between text-label-sm font-label">
              <span className="text-status-confirmed-text tabular-nums">
                {counts.booking_confirmed} Confirmed
              </span>
              <span className="text-outline-strong">·</span>
              <span className="text-status-started-text tabular-nums">
                {counts.puja_started} Started
              </span>
              <span className="text-outline-strong">·</span>
              <span className="text-status-completed-text tabular-nums">
                {counts.puja_completed} Done
              </span>
              <span className="text-outline-strong">·</span>
              <span className="text-status-video-text tabular-nums">
                {counts.video_available} Video
              </span>
            </div>

            {/* Desktop 4-column Strip */}
            <div className="hidden md:grid flex-1 grid-cols-4 items-center gap-gutter-md">
              {BOOKING_STATUSES.map((s, idx) => {
                const statusMeta = STATUS_META[s];
                return (
                  <div
                    key={s}
                    className={`flex items-center justify-between gap-2 ${
                      idx < BOOKING_STATUSES.length - 1 ? 'pr-4 border-r border-card-border' : ''
                    }`}
                  >
                    <span className="flex items-center gap-2 font-body text-body-sm text-charcoal">
                      <span className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`} />
                      {statusMeta.label}
                    </span>
                    <span className="font-label text-label-md text-charcoal tabular-nums bg-cream px-2 py-0.5 rounded-full">
                      {counts[s]}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Responsive Bookings Table + Pagination */}
          <BookingsTable
            bookings={bookings}
            meta={meta}
            loading={bookingsLoading}
            error={bookingsError}
            searchQuery={searchInput}
            statusFilter={statusFilter}
            sortValue={sortValue}
            onSearchChange={setSearchInput}
            onStatusChange={handleStatusChange}
            onSortChange={handleSortChange}
            onPageChange={setPage}
            onResetFilters={handleResetFilters}
          />
        </div>
      </div>

      <NewBookingModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={handleBookingCreated}
      />
    </main>
  );
}
