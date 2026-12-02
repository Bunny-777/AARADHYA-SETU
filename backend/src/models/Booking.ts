import mongoose, { Schema, Document } from 'mongoose';
import { BOOKING_STATUSES, BookingStatus } from '../utils/workflow';

export interface StatusHistoryEntry {
  status: BookingStatus;
  at: Date;
}

export interface BookingDoc extends Document {
  bookingId: string;
  devoteeName: string;
  phone: string;
  pujaName: string;
  pujaDate: Date;
  amount: number;
  status: BookingStatus;
  videoUrl?: string;
  statusHistory: StatusHistoryEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const statusHistorySchema = new Schema<StatusHistoryEntry>(
  {
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    at: { type: Date, required: true, default: Date.now },
  },
  { _id: false }
);

const bookingSchema = new Schema<BookingDoc>(
  {
    bookingId: { type: String, required: true, unique: true, trim: true },
    devoteeName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    pujaName: { type: String, required: true, trim: true },
    pujaDate: { type: Date, required: true },
    amount: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'booking_confirmed',
      required: true,
    },
    videoUrl: { type: String, trim: true },
    statusHistory: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

bookingSchema.index({ status: 1 });
bookingSchema.index({ pujaDate: 1 });
bookingSchema.index({ devoteeName: 'text', pujaName: 'text' });

export const Booking =
  (mongoose.models.Booking as mongoose.Model<BookingDoc>) ||
  mongoose.model<BookingDoc>('Booking', bookingSchema);
