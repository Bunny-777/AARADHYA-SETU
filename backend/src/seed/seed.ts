import mongoose from 'mongoose';
import { env } from '../config/env';
import { Booking } from '../models/Booking';
import { Counter } from '../models/Counter';
import { Notification } from '../models/Notification';
import { renderStatusNotification } from '../services/templates';
import { BOOKING_STATUSES, BookingStatus } from '../utils/workflow';

interface SeedBookingInput {
  devoteeName: string;
  phone: string;
  pujaName: string;
  daysOffset: number;
  amount: number;
  targetStatus: BookingStatus;
}

const SEED_BOOKINGS: SeedBookingInput[] = [
  {
    devoteeName: 'Rahul Sharma',
    phone: '+91 98201 44120',
    pujaName: 'Satyanarayan Puja',
    daysOffset: 1,
    amount: 5100,
    targetStatus: 'puja_started',
  },
  {
    devoteeName: 'Priya Nair',
    phone: '+91 98450 22918',
    pujaName: 'Rudrabhishek',
    daysOffset: 2,
    amount: 3100,
    targetStatus: 'booking_confirmed',
  },
  {
    devoteeName: 'Amit Verma',
    phone: '+91 98112 77304',
    pujaName: 'Griha Pravesh Puja',
    daysOffset: 3,
    amount: 11000,
    targetStatus: 'puja_completed',
  },
  {
    devoteeName: 'Sunita Iyer',
    phone: '+91 98802 61540',
    pujaName: 'Lakshmi Puja',
    daysOffset: 5,
    amount: 2100,
    targetStatus: 'booking_confirmed',
  },
  {
    devoteeName: 'Karan Mehta',
    phone: '+91 98220 55891',
    pujaName: 'Maha Mrityunjaya Jaap',
    daysOffset: 6,
    amount: 7500,
    targetStatus: 'video_available',
  },
  {
    devoteeName: 'Ananya Deshmukh',
    phone: '+91 98921 33412',
    pujaName: 'Satyanarayan Puja',
    daysOffset: 8,
    amount: 5100,
    targetStatus: 'puja_completed',
  },
  {
    devoteeName: 'Vikramaditya Joshi',
    phone: '+91 97654 11209',
    pujaName: 'Rudrabhishek',
    daysOffset: 10,
    amount: 4100,
    targetStatus: 'puja_started',
  },
  {
    devoteeName: 'Meera Krishnan',
    phone: '+91 98401 88723',
    pujaName: 'Lakshmi Puja',
    daysOffset: 12,
    amount: 1100,
    targetStatus: 'video_available',
  },
  {
    devoteeName: 'Rohan Kulkarni',
    phone: '+91 99234 60518',
    pujaName: 'Griha Pravesh Puja',
    daysOffset: 15,
    amount: 9500,
    targetStatus: 'booking_confirmed',
  },
  {
    devoteeName: 'Kavita Choudhary',
    phone: '+91 98290 44711',
    pujaName: 'Maha Mrityunjaya Jaap',
    daysOffset: 19,
    amount: 8100,
    targetStatus: 'puja_completed',
  },
  {
    devoteeName: 'Siddharth Malhotra',
    phone: '+91 98104 72930',
    pujaName: 'Satyanarayan Puja',
    daysOffset: 24,
    amount: 3500,
    targetStatus: 'booking_confirmed',
  },
  {
    devoteeName: 'Deepika Banerjee',
    phone: '+91 98301 51284',
    pujaName: 'Rudrabhishek',
    daysOffset: 28,
    amount: 6100,
    targetStatus: 'puja_started',
  },
];

export async function seedDatabase(): Promise<{ bookings: number; notifications: number }> {
  await Promise.all([
    Booking.deleteMany({}),
    Notification.deleteMany({}),
    Counter.deleteMany({}),
  ]);

  const now = Date.now();
  let notificationCount = 0;

  for (let i = 0; i < SEED_BOOKINGS.length; i++) {
    const item = SEED_BOOKINGS[i];
    const bookingId = `AS-${1001 + i}`;
    const pujaDate = new Date(now + item.daysOffset * 24 * 60 * 60 * 1000);
    const stageIndex = BOOKING_STATUSES.indexOf(item.targetStatus);
    const stagesReached = BOOKING_STATUSES.slice(0, stageIndex + 1);
    const baseCreatedAt = new Date(now - (12 - i) * 6 * 60 * 60 * 1000);

    const statusHistory = stagesReached.map((status, idx) => ({
      status,
      at: new Date(baseCreatedAt.getTime() + idx * 45 * 60 * 1000),
    }));

    const videoUrl =
      item.targetStatus === 'video_available'
        ? `https://cdn.pujaflow.in/videos/${bookingId.toLowerCase()}.mp4`
        : undefined;

    const booking = await Booking.create({
      bookingId,
      devoteeName: item.devoteeName,
      phone: item.phone,
      pujaName: item.pujaName,
      pujaDate,
      amount: item.amount,
      status: item.targetStatus,
      ...(videoUrl ? { videoUrl } : {}),
      statusHistory,
    });

    for (let s = 0; s < stagesReached.length; s++) {
      const stage = stagesReached[s];
      const message = renderStatusNotification(stage, {
        devoteeName: booking.devoteeName,
        pujaName: booking.pujaName,
        bookingId: booking.bookingId,
        videoLink: booking.videoUrl,
      });

      await Notification.create({
        booking: booking._id,
        bookingId: booking.bookingId,
        devoteeName: booking.devoteeName,
        phone: booking.phone,
        status: stage,
        templateKey: stage,
        message,
        channel: 'whatsapp_mock',
        deliveryStatus: 'sent_mock',
        createdAt: statusHistory[s].at,
      });
      notificationCount++;
    }
  }

  await Counter.create({ _id: 'bookingId', seq: SEED_BOOKINGS.length });

  return { bookings: SEED_BOOKINGS.length, notifications: notificationCount };
}

async function run(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);
  const result = await seedDatabase();
  console.info(
    `Seeded ${result.bookings} bookings and ${result.notifications} notifications.`
  );
  await mongoose.disconnect();
}

if (require.main === module) {
  run().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
}
