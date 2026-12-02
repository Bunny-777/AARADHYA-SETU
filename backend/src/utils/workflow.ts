export const BOOKING_STATUSES = [
  'booking_confirmed',
  'puja_started',
  'puja_completed',
  'video_available',
] as const;

export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/**
 * Pure workflow transition helper. Returns the single next status in the pipeline
 * or null if the booking is already at the terminal stage (`video_available`).
 */
export function getNextStatus(current: BookingStatus): BookingStatus | null {
  const index = BOOKING_STATUSES.indexOf(current);
  if (index === -1 || index === BOOKING_STATUSES.length - 1) {
    return null;
  }
  return BOOKING_STATUSES[index + 1];
}
