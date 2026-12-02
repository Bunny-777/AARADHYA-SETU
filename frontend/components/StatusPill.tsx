import { BookingStatus, STATUS_META } from '@/lib/constants';

interface StatusPillProps {
  status: BookingStatus;
  compact?: boolean;
  labelOverride?: string;
}

export function StatusPill({ status, compact = false, labelOverride }: StatusPillProps) {
  const meta = STATUS_META[status];

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 rounded-full font-label whitespace-nowrap ${meta.bgClass} ${meta.textClass} ${
        compact ? 'px-2.5 py-0.5 text-label-sm md:px-3 md:py-1 md:text-label-md' : 'px-3 py-1 text-label-md'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      <span>{labelOverride ?? meta.label}</span>
    </span>
  );
}
