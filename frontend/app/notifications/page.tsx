'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { Bell, Search } from 'lucide-react';
import { NotificationsSkeleton } from '@/components/Skeleton';
import { StatusPill } from '@/components/StatusPill';
import { NotificationItem, PaginationMeta, fetchNotifications } from '@/lib/api';
import {
  BOOKING_STATUSES,
  BookingStatus,
  STATUS_META,
  formatRelativeTime,
} from '@/lib/constants';

const PAGE_LIMIT = 10;

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<BookingStatus | 'all'>('all');
  const [page, setPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadNotifications = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchNotifications({
        search: debouncedSearch,
        status: stageFilter,
        page,
        limit: PAGE_LIMIT,
      });
      setNotifications(res.data);
      setMeta(res.meta);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to fetch notifications.');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, stageFilter, page]);

  useEffect(() => {
    void loadNotifications();
  }, [loadNotifications]);

  function toggleExpand(id: string) {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleReset() {
    setSearchInput('');
    setDebouncedSearch('');
    setStageFilter('all');
    setPage(1);
    void loadNotifications();
  }

  const startItem = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endItem = Math.min(meta.page * meta.limit, meta.total);
  const pageNumbers = Array.from({ length: meta.totalPages }, (_, i) => i + 1);

  return (
    <main className="flex-1 min-w-0">
      {/* Header with Faint Saffron Glow */}
      <header className="saffron-header-glow px-4 pt-5 pb-4 md:px-page-margin md:pt-gutter-xl md:pb-gutter-lg">
        <div className="max-w-[1120px] mx-auto">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-charcoal">
            Notifications Log
          </h1>
          <p className="font-body text-body-sm md:text-body-md text-secondary-text mt-0.5 md:mt-1">
            <span className="md:hidden">Automated WhatsApp updates sent to devotees</span>
            <span className="hidden md:inline">
              Automated WhatsApp updates sent to devotees across all puja stages
            </span>
          </p>
        </div>
      </header>

      <div className="px-4 pb-6 md:px-page-margin md:pb-gutter-xl">
        <div className="max-w-[1120px] mx-auto flex flex-col gap-3.5 md:gap-0">
          {/* Toolbar */}
          <div className="md:bg-pure-white md:border md:border-b-0 md:border-card-border md:rounded-t-lg md:p-gutter-lg flex flex-col md:flex-row md:flex-wrap md:items-center md:justify-between gap-2.5 md:gap-gutter-md">
            <label className="relative flex items-center w-full md:flex-1 md:min-w-[260px] md:max-w-md">
              <span className="sr-only">Search notifications</span>
              <Search
                className="w-4 h-4 text-secondary-text absolute left-3.5 pointer-events-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                id="notif-search"
                type="search"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by devotee, booking ID, or message"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-md bg-pure-white md:bg-cream/60 border border-card-border text-body-md text-charcoal placeholder:text-secondary-text focus:bg-pure-white focus:outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/20"
              />
            </label>

            <select
              id="stage-filter"
              aria-label="Filter by stage"
              value={stageFilter}
              onChange={(e) => {
                setStageFilter(e.target.value as BookingStatus | 'all');
                setPage(1);
              }}
              className="w-full md:w-auto px-3.5 py-2.5 md:pr-9 rounded-md bg-pure-white border border-card-border text-body-sm md:text-body-md text-charcoal focus:outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/20"
            >
              <option value="all">All Stages</option>
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {STATUS_META[s].label}
                </option>
              ))}
            </select>
          </div>

          {/* Content Container */}
          <section className="md:bg-pure-white md:border md:border-card-border md:rounded-b-lg md:shadow-[0_1px_3px_rgba(42,47,54,0.04),0_4px_12px_rgba(232,104,26,0.03)] overflow-hidden">
            {error ? (
              <div className="bg-pure-white border border-error-border rounded-lg md:border-0 md:rounded-none py-12 px-6 text-center flex flex-col items-center gap-3">
                <p className="font-title text-title-md text-error-text">
                  Unable to load notifications
                </p>
                <p className="font-body text-body-md text-secondary-text max-w-md">{error}</p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-1 px-4 py-2 rounded-md border border-card-border bg-pure-white hover:bg-saffron-tint font-label text-label-md text-charcoal"
                >
                  Retry
                </button>
              </div>
            ) : loading ? (
              <div className="bg-pure-white border border-card-border rounded-lg md:border-0 md:rounded-none">
                <NotificationsSkeleton rows={5} />
              </div>
            ) : notifications.length === 0 ? (
              <div className="bg-pure-white border border-card-border rounded-lg md:border-0 md:rounded-none py-16 px-6 text-center flex flex-col items-center justify-center gap-3">
                <div className="w-12 h-12 rounded-full bg-saffron-tint text-saffron flex items-center justify-center mx-auto">
                  <Bell className="w-6 h-6" strokeWidth={1.75} aria-hidden="true" />
                </div>
                <h2 className="font-title text-title-md text-charcoal mt-1">
                  No notifications found
                </h2>
                <p className="font-body text-body-md text-secondary-text max-w-sm mx-auto">
                  Try clearing your search query or stage filter to view sent WhatsApp updates.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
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
                        <th
                          scope="col"
                          className="py-3.5 px-6 font-label text-label-md text-secondary-text"
                        >
                          Booking ID
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-4 font-label text-label-md text-secondary-text"
                        >
                          Devotee
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-4 font-label text-label-md text-secondary-text"
                        >
                          Message
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-4 font-label text-label-md text-secondary-text"
                        >
                          Stage
                        </th>
                        <th
                          scope="col"
                          className="py-3.5 px-6 font-label text-label-md text-secondary-text text-right"
                        >
                          Timestamp
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-card-border">
                      {notifications.map((item) => {
                        const expanded = Boolean(expandedIds[item._id]);
                        return (
                          <tr
                            key={item._id}
                            className="hover:bg-saffron-tint/30 transition-colors duration-state-change"
                          >
                            <td className="py-5 px-6 align-top whitespace-nowrap">
                              <Link
                                href={`/bookings/${item.bookingId}`}
                                className="font-label text-label-lg text-saffron-text hover:underline tabular-nums"
                              >
                                {item.bookingId}
                              </Link>
                            </td>
                            <td className="py-5 px-4 align-top font-label text-label-lg text-charcoal whitespace-nowrap">
                              {item.devoteeName}
                            </td>
                            <td className="py-5 px-4 align-top max-w-md">
                              <p
                                className={`font-body text-body-md text-charcoal ${
                                  expanded ? '' : 'line-clamp-1'
                                }`}
                              >
                                {item.message}
                              </p>
                              <button
                                type="button"
                                onClick={() => toggleExpand(item._id)}
                                className="font-label text-label-md text-saffron-text mt-1 hover:underline"
                              >
                                {expanded ? 'Show less' : 'Read more'}
                              </button>
                            </td>
                            <td className="py-5 px-4 align-top">
                              <StatusPill status={item.status} />
                            </td>
                            <td className="py-5 px-6 align-top text-right font-body text-body-sm text-secondary-text tabular-nums whitespace-nowrap">
                              {formatRelativeTime(item.createdAt)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards */}
                <div className="md:hidden flex flex-col gap-3">
                  {notifications.map((item) => (
                    <article
                      key={item._id}
                      className="bg-pure-white border border-card-border rounded-lg p-4 shadow-[0_1px_3px_rgba(42,47,54,0.04)] flex flex-col gap-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Link
                          href={`/bookings/${item.bookingId}`}
                          className="font-label text-label-lg text-saffron-text hover:underline tabular-nums"
                        >
                          {item.bookingId}
                        </Link>
                        <StatusPill status={item.status} compact />
                      </div>
                      <div className="font-label text-label-md text-charcoal">
                        {item.devoteeName}
                      </div>
                      <p className="font-body text-body-sm text-secondary-text">{item.message}</p>
                      <div className="pt-1 text-label-sm text-muted-text tabular-nums">
                        {formatRelativeTime(item.createdAt)}
                      </div>
                    </article>
                  ))}
                </div>

                {/* Server-Side Pagination */}
                <div className="pt-3 md:px-6 md:py-4 md:border-t md:border-card-border flex items-center justify-between">
                  <p className="font-body text-body-sm text-secondary-text tabular-nums">
                    <span className="md:hidden">
                      {startItem}–{endItem} of {meta.total}
                    </span>
                    <span className="hidden md:inline">
                      Showing {startItem}–{endItem} of {meta.total} notifications
                    </span>
                  </p>

                  <div className="md:hidden inline-flex items-center gap-2">
                    <button
                      type="button"
                      disabled={meta.page <= 1}
                      onClick={() => setPage(meta.page - 1)}
                      className="px-3 py-1.5 rounded-md border border-card-border bg-pure-white text-label-md text-charcoal disabled:text-muted-text disabled:cursor-not-allowed"
                    >
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={meta.page >= meta.totalPages}
                      onClick={() => setPage(meta.page + 1)}
                      className="px-3 py-1.5 rounded-md border border-card-border bg-pure-white text-label-md text-charcoal disabled:text-muted-text disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>

                  <nav aria-label="Pagination" className="hidden md:inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={meta.page <= 1}
                      onClick={() => setPage(meta.page - 1)}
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
                          onClick={() => setPage(pageNum)}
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
                      onClick={() => setPage(meta.page + 1)}
                      className="px-3 py-1.5 rounded-md border border-card-border text-label-md text-charcoal hover:bg-saffron-tint disabled:text-muted-text disabled:hover:bg-transparent disabled:cursor-not-allowed transition-colors duration-state-change"
                    >
                      Next
                    </button>
                  </nav>
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
