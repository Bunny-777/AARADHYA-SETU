import { describe, expect, it } from 'vitest';
import { BOOKING_STATUSES, getNextStatus } from '../utils/workflow';

describe('workflow state machine', () => {
  it('advances through BOOKING_STATUSES in exact order and returns null at the end', () => {
    expect(BOOKING_STATUSES).toEqual([
      'booking_confirmed',
      'puja_started',
      'puja_completed',
      'video_available',
    ]);

    expect(getNextStatus('booking_confirmed')).toBe('puja_started');
    expect(getNextStatus('puja_started')).toBe('puja_completed');
    expect(getNextStatus('puja_completed')).toBe('video_available');
    expect(getNextStatus('video_available')).toBeNull();
  });
});
