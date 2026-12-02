'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChevronRight, Search } from 'lucide-react';
import { Booking, PaginationMeta } from '@/lib/api';
import {
  BOOKING_STATUSES,
  BookingStatus,
  STATUS_META,
  formatDate,
  formatINR,
} from '@/lib/constants';
import { BookingsTableSkeleton } from './Skeleton';
import { StatusPill } from './StatusPill';

export type SortOption =
  | 'createdAt:desc'
  | 'pujaDate:desc'
  | 'pujaDate:asc'
  | 'amount:desc'
  | 'amount:asc';

interface BookingsTableProps {
  bookings: Booking[];
  meta: PaginationMeta;
  loading: boolean;
  error?: string | null;
  searchQuery: string;
  statusFilter: BookingStatus | 'all';
  sortValue: SortOption;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: BookingStatus | 'all') => void;
  onSortChange: (value: SortOption) => void;
  onPageChange: (page: number) => void;
  onResetFilters: () => void;
}

export function BookingsTable({
  bookings,
  meta,
  loading,
  error,
  searchQuery,
  statusFilter,
  sortValue,
  onSearchChange,
  onStatusChange,
  onSortChange,
  onPageChange,
  onResetFilters,
}: BookingsTableProps) {
  const router = useRouter();

  const startItem = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endItem = Math.min(meta.page * meta.limit, meta.total);

  const pageNumbers = Array.from({ length: meta.totalPages }, (_, i) => i + 1);

  return (
    <section id="bookings-section" aria-label="Bookings list" className="flex flex-col gap-3 md:gap-0">
      {/* Toolbar (Mobile standalone, Desktop integrated top bar) */}
      <div className="md:bg-pure-white md:border md:border-b-0 md:border-card-border md:rounded-t-lg md:p-gutter-lg md:shadow-[0_1px_3px_rgba(42,47,54,0.04)] flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-2.5 md:gap-gutter-md">
        <label className="relative flex items-center w-full md:flex-1 md:min-w-[280px] md:max-w-md">
          <span className="sr-only">Search bookings</span>
          <Search
            className="w-4 h-4 text-secondary-text absolute left-3.5 pointer-events-none"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <input
            id="booking-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, puja or booking ID"
            className="w-full pl-10 pr-3.5 py-2.5 rounded-md bg-pure-white md:bg-cream/60 border border-card-border text-body-md text-charcoal placeholder:text-secondary-text focus:bg-pure-white focus:outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/20 transition-colors duration-state-change"
          />
        </label>

        <div className="grid grid-cols-2 md:flex md:items-center gap-2.5 md:gap-3">
          <select
            id="status-filter"
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => onStatusChange(e.target.value as BookingStatus | 'all')}
            className="px-3 md:px-3.5 py-2 md:py-2.5 md:pr-9 rounded-md bg-pure-white border border-card-border text-body-sm md:text-body-md text-charcoal focus:outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/20"
          >
            <option value="all">All Statuses</option>
            {BOOKING_STATUSES.map((s) => (
              <option key={s} value={s}>
                {STATUS_META[s].label}
              </option>
            ))}
          </select>

          <select
            id="sort-select"
            aria-label="Sort bookings"
            value={sortValue}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            className="px-3 md:px-3.5 py-2 md:py-2.5 md:pr-9 rounded-md bg-pure-white border border-card-border text-body-sm md:text-body-md text-charcoal focus:outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/20"
          >
            <option value="createdAt:desc">Sort: Recent</option>
            <option value="pujaDate:desc">Sort: Date (Newest)</option>
            <option value="pujaDate:asc">Sort: Date (Oldest)</option>
            <option value="amount:desc">Sort: Amount (High–Low)</option>
            <option value="amount:asc">Sort: Amount (Low–High)</option>
          </select>
        </div>
      </div>

      {/* Main Table / Cards Container */}
      <div className="md:bg-pure-white md:border md:border-card-border md:rounded-b-lg md:shadow-[0_1px_3px_rgba(42,47,54,0.04),0_4px_12px_rgba(232,104,26,0.03)] overflow-hidden">
        {error ? (
          <div className="bg-pure-white border border-error-border rounded-lg md:border-0 md:rounded-none py-12 px-6 text-center flex flex-col items-center gap-3">
            <p className="font-title text-title-md text-error-text">Unable to load bookings</p>
            <p className="font-body text-body-md text-secondary-text max-w-md">{error}</p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-1 px-4 py-2 rounded-md border border-card-border bg-pure-white hover:bg-saffron-tint font-label text-label-md text-charcoal transition-colors duration-state-change"
            >
              Retry
            </button>
          </div>
        ) : loading ? (
          <div className="bg-pure-white border border-card-border rounded-lg md:border-0 md:rounded-none">
            <BookingsTableSkeleton rows={5} />
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-pure-white border border-card-border rounded-lg md:border-0 md:rounded-none py-16 px-6 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-full bg-saffron-tint text-saffron flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
            </div>
            <h3 className="font-title text-title-md text-charcoal mt-1">
              No bookings match your search
            </h3>
            <p className="font-body text-body-md text-secondary-text max-w-sm mx-auto">
              Try clearing your status filter or searching by another devotee name, puja, or booking ID.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-2 px-4 py-2 rounded-md border border-card-border bg-pure-white hover:bg-saffron-tint font-label text-label-md text-charcoal transition-colors duration-state-change"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-card-border bg-cream/40">
                    <th scope="col" className="py-3.5 px-6 font-label text-label-md text-secondary-text">
                      Booking ID
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-label text-label-md text-secondary-text">
                      Devotee
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-label text-label-md text-secondary-text">
                      Puja
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-label text-label-md text-secondary-text">
                      Date
                    </th>
                    <th
                      scope="col"
                      className="py-3.5 px-4 font-label text-label-md text-secondary-text text-right"
                    >
                      Amount (₹)
                    </th>
                    <th scope="col" className="py-3.5 px-4 font-label text-label-md text-secondary-text">
                      Status
                    </th>
                    <th
                      scope="col"
                      className="py-3.5 px-6 font-label text-label-md text-secondary-text text-right"
                    >
                      <span className="sr-only">View</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-card-border">
                  {bookings.map((booking) => (
                    <tr
                      key={booking._id}
                      onClick={() => router.push(`/bookings/${booking.bookingId}`)}
                      className="hover:bg-saffron-tint/40 transition-colors duration-state-change cursor-pointer"
                    >
                      <td className="py-5 px-6 font-label text-label-lg text-charcoal tabular-nums whitespace-nowrap">
                        {booking.bookingId}
                      </td>
                      <td className="py-5 px-4">
                        <div className="font-label text-label-lg text-charcoal">
                          {booking.devoteeName}
                        </div>
                        <div className="font-body text-body-sm text-secondary-text tabular-nums">
                          {booking.phone}
                        </div>
                      </td>
                      <td className="py-5 px-4 font-body text-body-md text-charcoal">
                        {booking.pujaName}
                      </td>
                      <td className="py-5 px-4 font-body text-body-md text-secondary-text tabular-nums whitespace-nowrap">
                        {formatDate(booking.pujaDate)}
                      </td>
                      <td className="py-5 px-4 font-label text-label-lg text-charcoal tabular-nums text-right whitespace-nowrap">
                        {formatINR(booking.amount)}
                      </td>
                      <td className="py-5 px-4">
                        <StatusPill status={booking.status} />
                      </td>
                      <td className="py-5 px-6 text-right">
                        <Link
                          href={`/bookings/${booking.bookingId}`}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-label text-label-md text-saffron-text hover:underline"
                        >
                          View
                          <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Stacked Cards */}
            <div className="md:hidden flex flex-col gap-3">
              {bookings.map((booking) => (
                <Link
                  key={booking._id}
                  href={`/bookings/${booking.bookingId}`}
                  className="bg-pure-white border border-card-border rounded-lg p-4 shadow-[0_1px_3px_rgba(42,47,54,0.04)] flex flex-col gap-2.5 active:bg-saffron-tint/30 transition-colors duration-state-change"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-label-lg text-charcoal tabular-nums">
                      {booking.bookingId}
                    </span>
                    <StatusPill status={booking.status} compact />
                  </div>
                  <div>
                    <div className="font-label text-label-lg text-charcoal">
                      {booking.devoteeName}
                    </div>
                    <div className="font-body text-body-sm text-secondary-text tabular-nums">
                      {booking.phone} · {booking.pujaName}
                    </div>
                  </div>
                  <div className="pt-2 border-t border-card-border flex items-center justify-between">
                    <span className="font-body text-body-sm text-secondary-text tabular-nums">
                      {formatDate(booking.pujaDate)}
                    </span>
                    <span className="flex items-center gap-2 font-label text-label-lg text-charcoal tabular-nums">
                      {formatINR(booking.amount)}
                      <ChevronRight
                        className="w-4 h-4 text-saffron-text"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              ))}
            </div>

            {/* Responsive Server-Side Pagination */}
            <div className="pt-1 md:px-6 md:py-4 md:border-t md:border-card-border flex items-center justify-between">
              <p className="font-body text-body-sm text-secondary-text tabular-nums">
                <span className="md:hidden">
                  {startItem}–{endItem} of {meta.total}
                </span>
                <span className="hidden md:inline">
                  Showing {startItem}–{endItem} of {meta.total} bookings
                </span>
              </p>

              {/* Mobile prev/next */}
              <div className="md:hidden inline-flex items-center gap-2">
                <button
                  type="button"
                  disabled={meta.page <= 1}
                  onClick={() => onPageChange(meta.page - 1)}
                  className="px-3 py-1.5 rounded-md border border-card-border bg-pure-white text-label-md text-charcoal disabled:text-muted-text disabled:cursor-not-allowed"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => onPageChange(meta.page + 1)}
                  className="px-3 py-1.5 rounded-md border border-card-border bg-pure-white text-label-md text-charcoal disabled:text-muted-text disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>

              {/* Desktop numbered pagination */}
              <nav aria-label="Pagination" className="hidden md:inline-flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={meta.page <= 1}
                  onClick={() => onPageChange(meta.page - 1)}
                  className="px-3 py-1.5 rounded-md border border-card-border text-label-md text-charcoal hover:bg-saffron-tint disabled:text-muted-text disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors duration-state-change"
                >
                  Previous
                </button>
                {pageNumbers.map((pageNum) => {
                  const active = pageNum === meta.page;
                  return (
                    <button
                      key={pageNum}
                      type="button"
                      aria-current={active ? 'page' : undefined}
                      onClick={() => onPageChange(pageNum)}
                      className={`w-8 h-8 rounded-md font-label text-label-md tabular-nums transition-colors duration-state-change ${
                        active
                          ? 'bg-saffron-btn text-pure-white'
                          : 'border border-card-border text-charcoal hover:bg-saffron-tint'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  type="button"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => onPageChange(meta.page + 1)}
                  className="px-3 py-1.5 rounded-md border border-card-border text-label-md text-charcoal hover:bg-saffron-tint disabled:text-muted-text disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors duration-state-change"
                >
                  Next
                </button>
              </nav>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
