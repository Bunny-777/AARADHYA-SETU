import mongoose, { Schema, ClientSession } from 'mongoose';

interface CounterDoc {
  _id: string;
  seq: number;
}

const counterSchema = new Schema<CounterDoc>(
  {
    _id: { type: String, required: true },
    seq: { type: Number, required: true, default: 0 },
  },
  { versionKey: false }
);

export const Counter =
  (mongoose.models.Counter as mongoose.Model<CounterDoc>) ||
  mongoose.model<CounterDoc>('Counter', counterSchema);

export async function getNextBookingId(session?: ClientSession): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { _id: 'bookingId' },
    { $inc: { seq: 1 } },
    { upsert: true, new: true, session }
  ).lean();

  const sequenceNumber = 1000 + (counter?.seq ?? 1);
  return `AS-${sequenceNumber}`;
}
