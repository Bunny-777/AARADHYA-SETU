export const BOOKING_STATUSES = [
  'booking_confirmed',
  'puja_started',
  'puja_completed',
  'video_available',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

export interface StatusMeta {
  label: string;
  shortLabel: string;
  stepShortLabel: string;
  description: string;
  bgClass: string;
  textClass: string;
  dotClass: string;
}

export const STATUS_META: Record<BookingStatus, StatusMeta> = {
  booking_confirmed: {
    label: 'Booking Confirmed',
    shortLabel: 'Confirmed',
    stepShortLabel: 'Confirmed',
    description: 'Scheduled & awaiting start',
    bgClass: 'bg-status-confirmed-bg',
    textClass: 'text-status-confirmed-text',
    dotClass: 'bg-status-confirmed-text',
  },
  puja_started: {
    label: 'Puja Started',
    shortLabel: 'Started',
    stepShortLabel: 'Started',
    description: 'Rituals in progress now',
    bgClass: 'bg-status-started-bg',
    textClass: 'text-status-started-text',
    dotClass: 'bg-status-started-text',
  },
  puja_completed: {
    label: 'Puja Completed',
    shortLabel: 'Completed',
    stepShortLabel: 'Completed',
    description: 'Awaiting video upload',
    bgClass: 'bg-status-completed-bg',
    textClass: 'text-status-completed-text',
    dotClass: 'bg-status-completed-text',
  },
  video_available: {
    label: 'Video Available',
    shortLabel: 'Video Ready',
    stepShortLabel: 'Video',
    description: 'Shared with devotees',
    bgClass: 'bg-status-video-bg',
    textClass: 'text-status-video-text',
    dotClass: 'bg-status-video-text',
  },
};

export const PUJA_OPTIONS = [
  'Satyanarayan Puja',
  'Rudrabhishek',
  'Griha Pravesh Puja',
  'Lakshmi Puja',
  'Maha Mrityunjaya Jaap',
] as const;

export function getNextStatus(current: BookingStatus): BookingStatus | null {
  const idx = BOOKING_STATUSES.indexOf(current);
  if (idx === -1 || idx === BOOKING_STATUSES.length - 1) return null;
  return BOOKING_STATUSES[idx + 1];
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export function formatDate(dateInput: string | Date): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '—';
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatHeaderDate(date: Date = new Date()): string {
  const weekday = WEEKDAYS[date.getDay()];
  const day = date.getDate();
  const month = MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatDateTime(dateInput: string | Date): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '—';
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${formatDate(d)}, ${hours}:${minutes} ${ampm}`;
}

export function formatRelativeTime(dateInput: string | Date): string {
  const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(d.getTime())) return '—';
  const diffMs = Date.now() - d.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? '' : 's'} ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? '' : 's'} ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) {
    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `Yesterday, ${hours}:${minutes} ${ampm}`;
  }
  if (diffDays < 7) return `${diffDays} days ago`;
  return formatDate(d);
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
