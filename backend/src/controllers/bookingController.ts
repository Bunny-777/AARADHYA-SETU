import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { z } from 'zod';
import { Booking } from '../models/Booking';
import { getNextBookingId } from '../models/Counter';
import { Notification } from '../models/Notification';
import { renderStatusNotification } from '../services/templates';
import { withOptionalTransaction } from '../services/transaction';
import { sendWhatsAppMock } from '../services/whatsapp';
import { AppError } from '../utils/errors';
import { BOOKING_STATUSES, BookingStatus, getNextStatus } from '../utils/workflow';

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/[\s\-()]/g, '');
  const stripped = digits.startsWith('+91')
    ? digits.slice(3)
    : digits.startsWith('91') && digits.length === 12
      ? digits.slice(2)
      : digits.startsWith('0') && digits.length === 11
        ? digits.slice(1)
        : digits;

  if (!/^[6-9]\d{9}$/.test(stripped)) {
    throw new z.ZodError([
      {
        code: z.ZodIssueCode.custom,
        message: 'Enter a valid 10-digit Indian mobile number',
        path: ['phone'],
      },
    ]);
  }

  return `+91 ${stripped.slice(0, 5)} ${stripped.slice(5)}`;
}

export const listBookingsQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(''),
  status: z
    .string()
    .trim()
    .optional()
    .transform((val) => (val === '' || val === 'all' ? undefined : val))
    .refine(
      (val) => val === undefined || (BOOKING_STATUSES as readonly string[]).includes(val),
      { message: 'Invalid status filter' }
    ),
  sort: z.enum(['pujaDate', 'amount', 'createdAt']).optional().default('createdAt'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

export const createBookingBodySchema = z.object({
  devoteeName: z.string().trim().min(2, 'Devotee name must be at least 2 characters').max(120),
  phone: z
    .string()
    .trim()
    .transform((val, ctx) => {
      try {
        return normalizeIndianPhone(val);
      } catch {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Enter a valid 10-digit Indian mobile number',
        });
        return z.NEVER;
      }
    }),
  pujaName: z.string().trim().min(2, 'Puja name is required').max(120),
  pujaDate: z.coerce
    .date()
    .refine((d) => !Number.isNaN(d.getTime()), { message: 'Valid puja date is required' }),
  amount: z.coerce.number().finite().positive('Amount must be greater than 0'),
});

export const advanceBookingBodySchema = z
  .object({
    targetStatus: z.enum(BOOKING_STATUSES).optional(),
  })
  .optional()
  .default({});

function getRouteId(req: Request): string {
  const raw = req.params.id;
  return Array.isArray(raw) ? raw[0] : raw;
}

function buildBookingIdentifierFilter(idOrBookingId: string): Record<string, unknown> {
  const trimmed = idOrBookingId.trim();
  if (mongoose.Types.ObjectId.isValid(trimmed)) {
    return { _id: new mongoose.Types.ObjectId(trimmed) };
  }
  return { bookingId: trimmed.toUpperCase() };
}

export async function listBookings(req: Request, res: Response): Promise<void> {
  const { search, status, sort, order, page, limit } = res.locals.validatedQuery as z.infer<
    typeof listBookingsQuerySchema
  >;

  const filter: Record<string, unknown> = {};
  if (status) {
    filter.status = status;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ devoteeName: regex }, { pujaName: regex }, { bookingId: regex }];
  }

  const sortOrder = order === 'asc' ? 1 : -1;
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .select(
        'bookingId devoteeName phone pujaName pujaDate amount status videoUrl statusHistory createdAt updatedAt'
      )
      .sort({ [sort]: sortOrder, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  res.json({
    data: bookings,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}

export async function getBookingById(req: Request, res: Response): Promise<void> {
  const idParam = getRouteId(req);
  const filter = buildBookingIdentifierFilter(idParam);
  const booking = await Booking.findOne(filter)
    .select(
      'bookingId devoteeName phone pujaName pujaDate amount status videoUrl statusHistory createdAt updatedAt'
    )
    .lean();

  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', `Booking "${idParam}" not found`);
  }

  res.json({ data: booking });
}

export async function createBooking(req: Request, res: Response): Promise<void> {
  const payload = req.body as z.infer<typeof createBookingBodySchema>;
  const now = new Date();

  const { booking, notification } = await withOptionalTransaction(async (session) => {
    const bookingId = await getNextBookingId(session);
    const [createdBooking] = await Booking.create(
      [
        {
          bookingId,
          devoteeName: payload.devoteeName,
          phone: payload.phone,
          pujaName: payload.pujaName,
          pujaDate: payload.pujaDate,
          amount: payload.amount,
          status: 'booking_confirmed',
          statusHistory: [{ status: 'booking_confirmed', at: now }],
        },
      ],
      { session }
    );

    const message = renderStatusNotification('booking_confirmed', {
      devoteeName: createdBooking.devoteeName,
      pujaName: createdBooking.pujaName,
      bookingId: createdBooking.bookingId,
    });

    const [createdNotification] = await Notification.create(
      [
        {
          booking: createdBooking._id,
          bookingId: createdBooking.bookingId,
          devoteeName: createdBooking.devoteeName,
          phone: createdBooking.phone,
          status: 'booking_confirmed',
          templateKey: 'booking_confirmed',
          message,
          channel: 'whatsapp_mock',
          deliveryStatus: 'sent_mock',
          createdAt: now,
        },
      ],
      { session }
    );

    return {
      booking: createdBooking.toObject(),
      notification: createdNotification.toObject(),
    };
  });

  await sendWhatsAppMock({
    phone: booking.phone,
    message: notification.message,
  });

  res.status(201).json({ data: booking });
}

export async function advanceBooking(req: Request, res: Response): Promise<void> {
  const { targetStatus } = (req.body ?? {}) as z.infer<typeof advanceBookingBodySchema>;
  const idParam = getRouteId(req);
  const filter = buildBookingIdentifierFilter(idParam);
  const now = new Date();

  const result = await withOptionalTransaction(async (session) => {
    const current = await Booking.findOne(filter)
      .select('_id bookingId devoteeName phone pujaName status videoUrl')
      .session(session ?? null)
      .lean();

    if (!current) {
      throw new AppError(404, 'NOT_FOUND', `Booking "${idParam}" not found`);
    }

    const nextStatus = getNextStatus(current.status as BookingStatus);
    if (!nextStatus) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        `Booking ${current.bookingId} is already at "video_available" and cannot advance further`
      );
    }

    if (targetStatus && targetStatus !== nextStatus) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        `Cannot transition from "${current.status}" to "${targetStatus}". Next allowed stage is "${nextStatus}".`
      );
    }

    const videoUrl =
      nextStatus === 'video_available'
        ? `https://cdn.pujaflow.in/videos/${current.bookingId.toLowerCase()}.mp4`
        : undefined;

    // Compare-and-set update ensures concurrent advance requests cannot both win
    const updatedBooking = await Booking.findOneAndUpdate(
      { _id: current._id, status: current.status },
      {
        $set: {
          status: nextStatus,
          ...(videoUrl ? { videoUrl } : {}),
        },
        $push: {
          statusHistory: { status: nextStatus, at: now },
        },
      },
      { new: true, session }
    )
      .select(
        'bookingId devoteeName phone pujaName pujaDate amount status videoUrl statusHistory createdAt updatedAt'
      )
      .lean();

    if (!updatedBooking) {
      throw new AppError(
        409,
        'INVALID_TRANSITION',
        `Booking ${current.bookingId} status changed concurrently. Please refresh and retry.`
      );
    }

    const message = renderStatusNotification(nextStatus, {
      devoteeName: updatedBooking.devoteeName,
      pujaName: updatedBooking.pujaName,
      bookingId: updatedBooking.bookingId,
      videoLink: updatedBooking.videoUrl,
    });

    const [createdNotification] = await Notification.create(
      [
        {
          booking: updatedBooking._id,
          bookingId: updatedBooking.bookingId,
          devoteeName: updatedBooking.devoteeName,
          phone: updatedBooking.phone,
          status: nextStatus,
          templateKey: nextStatus,
          message,
          channel: 'whatsapp_mock',
          deliveryStatus: 'sent_mock',
          createdAt: now,
        },
      ],
      { session }
    );

    return {
      booking: updatedBooking,
      notification: createdNotification.toObject(),
    };
  });

  await sendWhatsAppMock({
    phone: result.booking.phone,
    message: result.notification.message,
  });

  res.json({ data: result });
}

export async function getBookingNotifications(req: Request, res: Response): Promise<void> {
  const idParam = getRouteId(req);
  const filter = buildBookingIdentifierFilter(idParam);
  const booking = await Booking.findOne(filter).select('_id bookingId').lean();

  if (!booking) {
    throw new AppError(404, 'NOT_FOUND', `Booking "${idParam}" not found`);
  }

  const notifications = await Notification.find({ booking: booking._id })
    .select(
      'booking bookingId devoteeName phone status templateKey message channel deliveryStatus createdAt'
    )
    .sort({ createdAt: -1, _id: -1 })
    .lean();

  res.json({ data: notifications });
}

export async function getStats(_req: Request, res: Response): Promise<void> {
  const [grouped, totalNotifications] = await Promise.all([
    Booking.aggregate<{ _id: BookingStatus; count: number }>([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Notification.countDocuments(),
  ]);

  const counts: Record<BookingStatus, number> = {
    booking_confirmed: 0,
    puja_started: 0,
    puja_completed: 0,
    video_available: 0,
  };

  let totalBookings = 0;
  for (const row of grouped) {
    if (row._id in counts) {
      counts[row._id] = row.count;
      totalBookings += row.count;
    }
  }

  res.json({
    data: {
      totalBookings,
      totalNotifications,
      counts,
    },
  });
}
