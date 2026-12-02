import { NextFunction, Request, RequestHandler, Response, Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  advanceBooking,
  advanceBookingBodySchema,
  createBooking,
  createBookingBodySchema,
  getBookingById,
  getBookingNotifications,
  getStats,
  listBookings,
  listBookingsQuerySchema,
} from '../controllers/bookingController';
import { getHealth } from '../controllers/healthController';
import {
  listNotifications,
  listNotificationsQuerySchema,
} from '../controllers/notificationController';
import { validateBody, validateQuery } from '../middleware/validate';

const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<void> | void): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };

const writeLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many write requests, please try again shortly.',
      },
    });
  },
});

export const apiRouter = Router();

apiRouter.get('/health', getHealth);
apiRouter.get('/stats', asyncHandler(getStats));

apiRouter.get('/bookings', validateQuery(listBookingsQuerySchema), asyncHandler(listBookings));
apiRouter.post(
  '/bookings',
  writeLimiter,
  validateBody(createBookingBodySchema),
  asyncHandler(createBooking)
);
apiRouter.get('/bookings/:id', asyncHandler(getBookingById));
apiRouter.post(
  '/bookings/:id/advance',
  writeLimiter,
  validateBody(advanceBookingBodySchema),
  asyncHandler(advanceBooking)
);
apiRouter.get('/bookings/:id/notifications', asyncHandler(getBookingNotifications));

apiRouter.get(
  '/notifications',
  validateQuery(listNotificationsQuerySchema),
  asyncHandler(listNotifications)
);
