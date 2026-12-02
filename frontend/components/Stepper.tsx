'use client';

import { Check } from 'lucide-react';
import {
  BOOKING_STATUSES,
  BookingStatus,
  STATUS_META,
  getNextStatus,
} from '@/lib/constants';

interface StepperProps {
  currentStatus: BookingStatus;
  onAdvanceClick: () => void;
  advancing?: boolean;
}

export function Stepper({ currentStatus, onAdvanceClick, advancing = false }: StepperProps) {
  const currentIndex = BOOKING_STATUSES.indexOf(currentStatus);
  const nextStatus = getNextStatus(currentStatus);

  return (
    <section className="bg-pure-white border border-card-border rounded-lg p-4 md:p-gutter-lg shadow-[0_1px_3px_rgba(42,47,54,0.04)] md:shadow-[0_1px_3px_rgba(42,47,54,0.04),0_4px_12px_rgba(232,104,26,0.03)]">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <h2 className="font-title text-title-md md:text-title-lg text-charcoal">
          Workflow progress
        </h2>
        <span className="font-label text-label-sm md:text-label-md text-secondary-text tabular-nums">
          Step {currentIndex + 1} of {BOOKING_STATUSES.length}
        </span>
      </div>

      {/* Horizontal 4-Step Stepper */}
      <ol className="grid grid-cols-4 gap-1.5 md:gap-2 mb-5 md:mb-8">
        {BOOKING_STATUSES.map((stepStatus, idx) => {
          const meta = STATUS_META[stepStatus];
          const isReached = idx <= currentIndex;
          const isCurrent = idx === currentIndex;
          const isTerminalCurrent = isCurrent && currentStatus === 'video_available';

          return (
            <li key={stepStatus} className="flex flex-col items-center text-center gap-1.5 md:gap-2 relative">
              {isReached ? (
                <div
                  className={`w-8 h-8 md:w-9 md:h-9 rounded-full bg-saffron-btn text-pure-white flex items-center justify-center ${
                    isCurrent && !isTerminalCurrent
                      ? 'ring-4 ring-saffron-tint animate-pulse'
                      : isCurrent
                        ? 'ring-4 ring-saffron-tint'
                        : ''
                  }`}
                >
                  <Check className="w-3.5 h-3.5 md:w-4 md:h-4" strokeWidth={2.25} aria-hidden="true" />
                </div>
              ) : (
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-cream border border-outline-strong text-secondary-text flex items-center justify-center font-label text-label-sm md:text-label-md tabular-nums">
                  {idx + 1}
                </div>
              )}

              <span
                className={`leading-tight ${
                  isReached
                    ? 'font-label text-label-sm md:text-label-md text-charcoal'
                    : 'font-body text-label-sm md:text-body-sm text-secondary-text'
                }`}
              >
                <span className="md:hidden">{meta.stepShortLabel}</span>
                <span className="hidden md:inline">{meta.label}</span>
              </span>
            </li>
          );
        })}
      </ol>

      {nextStatus ? (
        <button
          type="button"
          disabled={advancing}
          onClick={onAdvanceClick}
          className="w-full py-3 md:py-3.5 px-4 md:px-6 rounded-md bg-saffron-btn hover:bg-saffron-btn-hover text-pure-white font-label text-label-lg transition-colors duration-state-change focus:outline-none focus:ring-2 focus:ring-saffron/30 disabled:opacity-60"
        >
          {advancing ? 'Updating status…' : `Move to ${STATUS_META[nextStatus].label}`}
        </button>
      ) : (
        <div className="w-full py-3 px-4 rounded-md bg-status-video-bg/60 text-status-video-text font-label text-label-md text-center">
          All workflow stages completed · Video shared with devotee
        </div>
      )}
    </section>
  );
}
