# Puja Flow Backend

Node.js + Express + TypeScript + MongoDB (Mongoose) + Zod API for the **Puja Flow** booking workflow and automated WhatsApp notification system.

## Setup & Run

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Variables:
   - `PORT` (default `4000`)
   - `MONGODB_URI` (default `mongodb://127.0.0.1:27017/puja-flow`)
   - `CLIENT_ORIGIN` (default `http://localhost:3000`)

3. **Seed sample data** (12 bookings + matching notifications, idempotent)
   ```bash
   npm run seed
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```
   Or build and run production bundle:
   ```bash
   npm run build && npm start
   ```

5. **Run tests**
   ```bash
   npm test
   ```

---

## API Reference

Base URL: `http://localhost:4000/api`  
Success envelope: `{ "data": ..., "meta": { ... }? }`  
Error envelope: `{ "error": { "code": "...", "message": "...", "details"?: ... } }`

### Health
```bash
curl http://localhost:4000/api/health
```

### Stats
```bash
curl http://localhost:4000/api/stats
```

### List Bookings (search, filter, sort, server-side pagination)
Query params: `search`, `status` (`booking_confirmed | puja_started | puja_completed | video_available`), `sort` (`pujaDate | amount | createdAt`), `order` (`asc | desc`), `page` (default `1`), `limit` (default `10`, max `50`).
```bash
curl "http://localhost:4000/api/bookings?search=Rahul&status=puja_started&sort=pujaDate&order=asc&page=1&limit=10"
```

### Get Booking by `_id` or `bookingId`
```bash
curl http://localhost:4000/api/bookings/AS-1001
```

### Create Booking
Creates the booking in `booking_confirmed` state, generates an auto-incrementing `AS-10XX` ID, saves the initial notification, and calls the WhatsApp sender.
```bash
curl -X POST http://localhost:4000/api/bookings \
  -H "Content-Type: application/json" \
  -d '{
    "devoteeName": "Aarav Patel",
    "phone": "9820144120",
    "pujaName": "Satyanarayan Puja",
    "pujaDate": "2026-12-15",
    "amount": 5100
  }'
```

### Advance Booking Status
Moves the booking to the next single allowed stage (`booking_confirmed -> puja_started -> puja_completed -> video_available`), creates and saves the notification, and dispatches the mock WhatsApp message. Returns `{ booking, notification }`.
```bash
curl -X POST http://localhost:4000/api/bookings/AS-1001/advance \
  -H "Content-Type: application/json" \
  -d '{}'
```

### Get Booking Notifications
```bash
curl http://localhost:4000/api/bookings/AS-1001/notifications
```

### List All Notifications (search, stage filter, pagination)
Query params: `search`, `status`, `page`, `limit`.
```bash
curl "http://localhost:4000/api/notifications?status=puja_started&page=1&limit=10"
```

---

## Technical Decisions

- **State machine as a constant array (`BOOKING_STATUSES`) + pure `getNextStatus()`**: Defining the ordered lifecycle in one `as const` tuple guarantees a single source of truth for Mongoose enums, Zod schemas, TypeScript types, and transition logic. `getNextStatus(current)` is pure and deterministic—returning the immediate next stage or `null` at `video_available`—making skipping or backward transitions impossible by construction.
- **Compare-and-set (`findOneAndUpdate`) + optional MongoDB transactions**: Advancing a booking uses an atomic `findOneAndUpdate({ _id, status: current.status }, ...)` precondition. If two operators double-click or race concurrently, MongoDB's document-level write lock lets only one update match `status: current.status`; the loser receives `null` and immediately gets `409 INVALID_TRANSITION` without creating a duplicate notification. When connected to a replica set, the update and notification insert execute inside `session.withTransaction`; on standalone local MongoDB instances where transactions are unsupported, `withOptionalTransaction` detects `hello.setName` / error code 20 and falls back gracefully while preserving compare-and-set atomicity.
- **WhatsApp sender behind an interface (`WhatsAppProvider`)**: `sendWhatsAppMock` delegates to a `WhatsAppProvider` interface (`send({ phone, message }) -> Promise<{ ok, provider, messageId }>`). Swapping in Twilio or the official WhatsApp Business Cloud API only requires implementing `WhatsAppProvider` without changing controllers, models, or tests.
