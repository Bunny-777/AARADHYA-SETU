import mongoose, { Schema, Document, Types } from 'mongoose';
import { BOOKING_STATUSES, BookingStatus } from '../utils/workflow';

export interface NotificationDoc extends Document {
  booking: Types.ObjectId;
  bookingId: string;
  devoteeName: string;
  phone: string;
  status: BookingStatus;
  templateKey: BookingStatus;
  message: string;
  channel: 'whatsapp_mock';
  deliveryStatus: 'sent_mock';
  createdAt: Date;
}

const notificationSchema = new Schema<NotificationDoc>(
  {
    booking: { type: Schema.Types.ObjectId, ref: 'Booking', required: true },
    bookingId: { type: String, required: true, trim: true },
    devoteeName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    templateKey: { type: String, enum: BOOKING_STATUSES, required: true },
    message: { type: String, required: true },
    channel: { type: String, enum: ['whatsapp_mock'], default: 'whatsapp_mock', required: true },
    deliveryStatus: { type: String, enum: ['sent_mock'], default: 'sent_mock', required: true },
    createdAt: { type: Date, default: Date.now, required: true },
  },
  { versionKey: false }
);

notificationSchema.index({ booking: 1, createdAt: -1 });
notificationSchema.index({ createdAt: -1 });

export const Notification =
  (mongoose.models.Notification as mongoose.Model<NotificationDoc>) ||
  mongoose.model<NotificationDoc>('Notification', notificationSchema);
