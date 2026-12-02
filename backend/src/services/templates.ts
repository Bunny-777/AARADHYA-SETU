import { BookingStatus } from '../utils/workflow';

export const NOTIFICATION_TEMPLATES: Record<BookingStatus, string> = {
  booking_confirmed:
    'Namaste {{devoteeName}}, your {{pujaName}} (Booking {{bookingId}}) is confirmed. We will keep you updated at every step.',
  puja_started:
    'Namaste {{devoteeName}}, your {{pujaName}} (Booking {{bookingId}}) has started. May it bring you peace and blessings.',
  puja_completed:
    'Namaste {{devoteeName}}, your {{pujaName}} (Booking {{bookingId}}) has been completed successfully. Your puja video will be shared soon.',
  video_available:
    'Namaste {{devoteeName}}, the video of your {{pujaName}} (Booking {{bookingId}}) is ready. Watch it here: {{videoLink}}',
};

export interface TemplateData {
  devoteeName?: string;
  pujaName?: string;
  bookingId?: string;
  videoLink?: string;
  [key: string]: string | undefined;
}

function sanitizeTemplateValue(raw: string): string {
  // Trim outer whitespace, collapse control chars, and strip HTML angle brackets
  return raw
    .trim()
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[<>]/g, '');
}

/**
 * Pure string template renderer. Throws if any placeholder in the template
 * lacks a non-empty value so "undefined" can never appear in an outgoing message.
 */
export function renderTemplate(template: string, data: TemplateData): string {
  return template.replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_match, key: string) => {
    if (!Object.prototype.hasOwnProperty.call(data, key)) {
      throw new Error(`Unknown or missing template placeholder: "${key}"`);
    }
    const rawValue = data[key];
    if (typeof rawValue !== 'string' || rawValue.trim().length === 0) {
      throw new Error(`Missing required template field: "${key}"`);
    }
    return sanitizeTemplateValue(rawValue);
  });
}

export function renderStatusNotification(
  status: BookingStatus,
  data: TemplateData
): string {
  const template = NOTIFICATION_TEMPLATES[status];
  return renderTemplate(template, data);
}
