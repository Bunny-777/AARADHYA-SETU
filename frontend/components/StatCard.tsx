import { BookingStatus, STATUS_META } from '@/lib/constants';
import { StatusPill } from './StatusPill';

interface StatCardProps {
  status: BookingStatus;
  count: number;
  active?: boolean;
  onClick?: () => void;
}

export function StatCard({ status, count, active = false, onClick }: StatCardProps) {
  const meta = STATUS_META[status];

  return (
    <article
      onClick={onClick}
      className={`h-full bg-pure-white border rounded-lg p-3.5 md:p-gutter-lg shadow-[0_1px_3px_rgba(42,47,54,0.04)] md:shadow-[0_1px_3px_rgba(42,47,54,0.04),0_4px_12px_rgba(232,104,26,0.03)] flex flex-col justify-between gap-2.5 md:gap-gutter-md transition-colors duration-state-change ${
        onClick ? 'cursor-pointer hover:border-outline-strong' : ''
      } ${active ? 'border-saffron ring-1 ring-saffron/30' : 'border-card-border'}`}
    >
      <header className="flex items-center justify-between">
        <span className="md:hidden">
          <StatusPill status={status} compact labelOverride={meta.shortLabel} />
        </span>
        <span className="hidden md:inline-flex">
          <StatusPill status={status} />
        </span>
      </header>
      <div>
        <p className="font-title text-title-lg md:text-headline-lg text-charcoal tabular-nums">
          {count}
        </p>
        <p className="hidden md:block font-body text-body-sm text-secondary-text mt-0.5">
          {meta.description}
        </p>
      </div>
    </article>
  );
}
