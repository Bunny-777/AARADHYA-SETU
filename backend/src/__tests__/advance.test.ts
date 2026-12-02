import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createApp } from '../app';
import { Booking } from '../models/Booking';
import { Counter } from '../models/Counter';
import { Notification } from '../models/Notification';

describe('POST /api/bookings/:id/advance', () => {
  let mongoServer: MongoMemoryServer;
  const app = createApp();

  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    await Promise.all([
      Booking.deleteMany({}),
      Notification.deleteMany({}),
      Counter.deleteMany({}),
    ]);
  });

  async function createSampleBooking() {
    const res = await request(app).post('/api/bookings').send({
      devoteeName: 'Rahul Sharma',
      phone: '9820144120',
      pujaName: 'Satyanarayan Puja',
      pujaDate: '2026-12-10',
      amount: 5100,
    });
    expect(res.status).toBe(201);
    return res.body.data;
  }

  it('advances step-by-step and returns 409 past video_available', async () => {
    const created = await createSampleBooking();
    expect(created.bookingId).toBe('AS-1001');
    expect(created.status).toBe('booking_confirmed');

    const step1 = await request(app).post(`/api/bookings/${created.bookingId}/advance`).send({});
    expect(step1.status).toBe(200);
    expect(step1.body.data.booking.status).toBe('puja_started');
    expect(step1.body.data.notification.status).toBe('puja_started');

    const step2 = await request(app).post(`/api/bookings/${created.bookingId}/advance`).send({});
    expect(step2.status).toBe(200);
    expect(step2.body.data.booking.status).toBe('puja_completed');

    const step3 = await request(app).post(`/api/bookings/${created.bookingId}/advance`).send({});
    expect(step3.status).toBe(200);
    expect(step3.body.data.booking.status).toBe('video_available');
    expect(step3.body.data.booking.videoUrl).toContain('as-1001');

    const pastEnd = await request(app).post(`/api/bookings/${created.bookingId}/advance`).send({});
    expect(pastEnd.status).toBe(409);
    expect(pastEnd.body.error.code).toBe('INVALID_TRANSITION');
  });

  it('prevents skipping stages with 409 INVALID_TRANSITION', async () => {
    const created = await createSampleBooking();

    const skipRes = await request(app)
      .post(`/api/bookings/${created.bookingId}/advance`)
      .send({ targetStatus: 'puja_completed' });

    expect(skipRes.status).toBe(409);
    expect(skipRes.body.error.code).toBe('INVALID_TRANSITION');

    const fresh = await Booking.findOne({ bookingId: created.bookingId }).lean();
    expect(fresh?.status).toBe('booking_confirmed');
  });

  it('handles two concurrent advance requests safely and creates only one notification', async () => {
    const created = await createSampleBooking();

    const [resA, resB] = await Promise.all([
      request(app).post(`/api/bookings/${created.bookingId}/advance`).send({}),
      request(app).post(`/api/bookings/${created.bookingId}/advance`).send({}),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    expect(statuses).toEqual([200, 409]);

    const notifications = await Notification.find({ bookingId: created.bookingId }).lean();
    // 1 for booking_confirmed + 1 for puja_started
    expect(notifications).toHaveLength(2);
    expect(notifications.filter((n) => n.status === 'puja_started')).toHaveLength(1);
  });
});
