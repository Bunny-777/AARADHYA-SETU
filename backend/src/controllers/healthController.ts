import { Request, Response } from 'express';
import mongoose from 'mongoose';

export function getHealth(_req: Request, res: Response): void {
  const readyState = mongoose.connection.readyState;
  res.json({
    data: {
      status: 'ok',
      db: readyState === 1 ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    },
  });
}
