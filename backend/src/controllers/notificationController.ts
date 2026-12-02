import { Request, Response } from 'express';
import { z } from 'zod';
import { Notification } from '../models/Notification';
import { BOOKING_STATUSES } from '../utils/workflow';

function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export const listNotificationsQuerySchema = z.object({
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
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(50).optional().default(10),
});

export async function listNotifications(_req: Request, res: Response): Promise<void> {
  const { search, status, page, limit } = res.locals.validatedQuery as z.infer<
    typeof listNotificationsQuerySchema
  >;

  const filter: Record<string, unknown> = {};
  if (status) {
    filter.status = status;
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ devoteeName: regex }, { bookingId: regex }, { message: regex }];
  }

  const skip = (page - 1) * limit;

  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .select(
        'booking bookingId devoteeName phone status templateKey message channel deliveryStatus createdAt'
      )
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Notification.countDocuments(filter),
  ]);

  res.json({
    data: notifications,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  });
}
