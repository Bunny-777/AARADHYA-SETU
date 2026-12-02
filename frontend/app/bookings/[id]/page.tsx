'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ExternalLink } from 'lucide-react';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { NotificationTimeline } from '@/components/NotificationTimeline';
import { BookingDetailSkeleton } from '@/components/Skeleton';
import { StatusPill } from '@/components/StatusPill';
import { Stepper } from '@/components/Stepper';
import { Toast, ToastState } from '@/components/Toast';
import {
  Booking,
  NotificationItem,
  advanceBooking,
  fetchBooking,
  fetchBookingNotifications,
} from '@/lib/api';
import {
  STATUS_META,
  formatDate,
  formatDateTime,
  formatINR,
  getNextStatus,
} from '@/lib/constants';

export default function BookingDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? '';

  const [booking, setBooking] = useState<Booking | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [advancing, setAdvancing] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [bookingData, notifData] = await Promise.all([
        fetchBooking(id),
        fetchBookingNotifications(id),
      ]);
      setBooking(bookingData);
      setNotifications(notifData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load booking details.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetail();
  }, [loadDetail]);

  async function handleConfirmAdvance() {
    if (!booking) return;
    const nextStatus = getNextStatus(booking.status);
    if (!nextStatus) return;

    const previousBooking = booking;
    const previousNotifications = notifications;

    setConfirmOpen(false);
    setAdvancing(true);

    // Optimistic update before API completes
    const optimisticBooking: Booking = {
      ...booking,
      status: nextStatus,
      statusHistory: [
        ...booking.statusHistory,
        { status: nextStatus, at: new Date().toISOString() },
      ],
    };
    setBooking(optimisticBooking);

    try {
      const result = await advanceBooking(booking.bookingId, nextStatus);
      setBooking(result.booking);
      setNotifications((prev) => [result.notification, ...prev]);
      window.dispatchEvent(new Event('pujaflow:stats-updated'));
      setToast({
        message: `Status updated. Notification sent to ${result.booking.devoteeName}`,
        variant: 'success',
      });
    } catch (err) {
      // Rollback on failure
      setBooking(previousBooking);
      setNotifications(previousNotifications);
      setToast({
        message:
          err instanceof Error
            ? `Could not update status: ${err.message}`
            : 'Could not update status. Changes reverted.',
        variant: 'error',
      });
    } finally {
      setAdvancing(false);
    }
  }

  const nextStatus = booking ? getNextStatus(booking.status) : null;

  return (
    <main className="flex-1 min-w-0 relative">
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {/* Header with Faint Saffron Glow */}
      <header className="saffron-header-glow px-4 pt-4 pb-4 md:px-page-margin md:pt-gutter-xl md:pb-gutter-lg">
        <div className="max-w-[1120px] mx-auto flex flex-col gap-2 md:gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1 md:gap-1.5 font-label text-label-md text-secondary-text hover:text-saffron-text w-fit transition-colors duration-state-change"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            <span>Back to Bookings</span>
          </Link>

          {booking ? (
            <div className="flex items-center justify-between md:justify-start gap-2 md:gap-4">
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-charcoal tabular-nums">
                {booking.bookingId}
              </h1>
              <StatusPill status={booking.status} />
            </div>
          ) : (
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-charcoal tabular-nums">
              {loading ? 'Loading booking…' : id}
            </h1>
          )}
        </div>
      </header>

      <div className="px-4 pb-6 md:px-page-margin md:pb-gutter-xl">
        {loading ? (
          <BookingDetailSkeleton />
        ) : error || !booking ? (
          <div className="max-w-[1120px] mx-auto bg-pure-white border border-card-border rounded-lg p-8 text-center flex flex-col items-center gap-3">
            <h2 className="font-title text-title-md text-charcoal">Booking not found</h2>
            <p className="font-body text-body-md text-secondary-text max-w-md">
              {error ?? `We could not find a booking matching "${id}".`}
            </p>
            <div className="flex items-center gap-3 mt-2">
              <Link
                href="/"
                className="px-4 py-2 rounded-md border border-card-border bg-pure-white hover:bg-saffron-tint font-label text-label-md text-charcoal transition-colors duration-state-change"
              >
                Back to Bookings
              </Link>
              <button
                type="button"
                onClick={() => void loadDetail()}
                className="px-4 py-2 rounded-md bg-saffron-btn hover:bg-saffron-btn-hover font-label text-label-md text-pure-white transition-colors duration-state-change"
              >
                Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-[1120px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-gutter-lg items-start">
            {/* Left Column: Booking Details Card */}
            <section className="lg:col-span-5 bg-pure-white border border-card-border rounded-lg p-4 md:p-gutter-lg shadow-[0_1px_3px_rgba(42,47,54,0.04)] md:shadow-[0_1px_3px_rgba(42,47,54,0.04),0_4px_12px_rgba(232,104,26,0.03)]">
              <h2 className="font-title text-title-md md:text-title-lg text-charcoal mb-3 md:mb-5">
                Booking details
              </h2>
              <dl className="divide-y divide-card-border text-body-sm md:text-body-md">
                <div className="py-2.5 md:py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-secondary-text">Devotee</dt>
                  <dd className="font-label md:text-label-lg text-charcoal text-right">
                    {booking.devoteeName}
                  </dd>
                </div>
                <div className="py-2.5 md:py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-secondary-text">Phone</dt>
                  <dd className="font-label md:text-label-lg text-charcoal tabular-nums text-right">
                    {booking.phone}
                  </dd>
                </div>
                <div className="py-2.5 md:py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-secondary-text">Puja</dt>
                  <dd className="font-label md:text-label-lg text-charcoal text-right">
                    {booking.pujaName}
                  </dd>
                </div>
                <div className="py-2.5 md:py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-secondary-text">Puja date</dt>
                  <dd className="font-label md:text-label-lg text-charcoal tabular-nums text-right">
                    {formatDate(booking.pujaDate)}
                  </dd>
                </div>
                <div className="py-2.5 md:py-3.5 flex items-center justify-between gap-4">
                  <dt className="text-secondary-text">Amount</dt>
                  <dd className="font-title text-title-md text-charcoal tabular-nums text-right">
                    {formatINR(booking.amount)}
                  </dd>
                </div>
                {booking.videoUrl && (
                  <div className="py-2.5 md:py-3.5 flex items-center justify-between gap-4">
                    <dt className="text-secondary-text">Puja video</dt>
                    <dd className="text-right">
                      <a
                        href={booking.videoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-label text-label-md text-saffron-text hover:underline"
                      >
                        <span>Watch video</span>
                        <ExternalLink className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                      </a>
                    </dd>
                  </div>
                )}
                <div className="pt-2.5 md:pt-3.5 flex items-center justify-between gap-4">
                  <dt className="text-secondary-text">Created</dt>
                  <dd className="font-body text-body-sm text-secondary-text tabular-nums text-right">
                    {formatDateTime(booking.createdAt)}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Right Column: Stepper + Notification History */}
            <div className="lg:col-span-7 flex flex-col gap-4 md:gap-gutter-lg">
              <Stepper
                currentStatus={booking.status}
                onAdvanceClick={() => setConfirmOpen(true)}
                advancing={advancing}
              />

              <NotificationTimeline notifications={notifications} />
            </div>
          </div>
        )}
      </div>

      {booking && nextStatus && (
        <ConfirmDialog
          open={confirmOpen}
          title="Confirm stage update"
          description={`Move ${booking.bookingId} to ${STATUS_META[nextStatus].label}? A WhatsApp message will be sent to the devotee.`}
          confirmLabel="Confirm & Send"
          loading={advancing}
          onConfirm={handleConfirmAdvance}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </main>
  );
}
