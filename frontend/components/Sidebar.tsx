'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Bell, Calendar, LayoutGrid } from 'lucide-react';
import { fetchStats } from '@/lib/api';

export function Sidebar() {
  const pathname = usePathname();
  const [totalBookings, setTotalBookings] = useState<number | null>(null);

  useEffect(() => {
    let active = true;

    const loadCount = async () => {
      try {
        const stats = await fetchStats();
        if (active) {
          setTotalBookings(stats.totalBookings);
        }
      } catch {
        // Keep previous count if backend is momentarily unavailable
      }
    };

    loadCount();

    const handleRefresh = () => {
      void loadCount();
    };
    window.addEventListener('pujaflow:stats-updated', handleRefresh);

    return () => {
      active = false;
      window.removeEventListener('pujaflow:stats-updated', handleRefresh);
    };
  }, [pathname]);

  const isDashboard = pathname === '/';
  const isBookings = pathname.startsWith('/bookings');
  const isNotifications = pathname.startsWith('/notifications');

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex w-[240px] shrink-0 bg-pure-white border-r border-card-border min-h-screen flex-col justify-between p-gutter-lg">
        <div className="flex flex-col gap-gutter-xl">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3 px-2">
            <div className="w-9 h-9 rounded-md bg-saffron-tint flex items-center justify-center text-saffron shrink-0">
              <svg
                className="w-5 h-5"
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
            <div>
              <div className="font-headline text-title-lg text-charcoal leading-tight">Puja Flow</div>
              <div className="font-label text-label-md text-secondary-text">Aaradhya Setu</div>
            </div>
          </Link>

          {/* Navigation */}
          <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
            <Link
              href="/"
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                isDashboard
                  ? 'bg-saffron-tint text-saffron-text'
                  : 'text-secondary-text hover:bg-cream hover:text-charcoal'
              }`}
            >
              <LayoutGrid className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>Dashboard</span>
            </Link>

            <Link
              href="/#bookings-section"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                isBookings
                  ? 'bg-saffron-tint text-saffron-text'
                  : 'text-secondary-text hover:bg-cream hover:text-charcoal'
              }`}
            >
              <span className="flex items-center gap-3">
                <Calendar className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Bookings</span>
              </span>
              {totalBookings !== null && (
                <span className="font-label text-label-md tabular-nums">
                  {totalBookings}
                </span>
              )}
            </Link>

            <Link
              href="/notifications"
              className={`flex items-center justify-between px-3.5 py-2.5 rounded-md font-label text-label-lg transition-colors duration-state-change ${
                isNotifications
                  ? 'bg-saffron-tint text-saffron-text'
                  : 'text-secondary-text hover:bg-cream hover:text-charcoal'
              }`}
            >
              <span className="flex items-center gap-3">
                <Bell className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>Notifications</span>
              </span>
              <span className="w-2 h-2 rounded-full bg-saffron" aria-hidden="true" />
            </Link>
          </nav>
        </div>

        {/* Footer Identity */}
        <div className="px-3 py-3 rounded-md bg-cream/70 border border-card-border">
          <div className="font-label text-label-md text-charcoal">Admin Console</div>
          <div className="font-body text-body-sm text-secondary-text">WhatsApp sync active</div>
        </div>
      </aside>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-pure-white border-t border-card-border px-4 py-2 flex items-center justify-around"
      >
        <Link
          href="/"
          className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors duration-state-change ${
            isDashboard ? 'text-saffron-text' : 'text-secondary-text'
          }`}
        >
          <LayoutGrid className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-label text-label-sm">Dashboard</span>
        </Link>

        <Link
          href="/#bookings-section"
          className={`flex flex-col items-center gap-1 px-3 py-1 transition-colors duration-state-change ${
            isBookings ? 'text-saffron-text' : 'text-secondary-text'
          }`}
        >
          <Calendar className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-label text-label-sm">Bookings</span>
        </Link>

        <Link
          href="/notifications"
          className={`relative flex flex-col items-center gap-1 px-3 py-1 transition-colors duration-state-change ${
            isNotifications ? 'text-saffron-text' : 'text-secondary-text'
          }`}
        >
          <Bell className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          {!isNotifications && (
            <span
              className="w-1.5 h-1.5 rounded-full bg-saffron absolute top-1 right-3.5"
              aria-hidden="true"
            />
          )}
          <span className="font-label text-label-sm">Notifications</span>
        </Link>
      </nav>
    </>
  );
}
