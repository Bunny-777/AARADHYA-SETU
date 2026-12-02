# Puja Flow — Aaradhya Setu

A full-stack puja booking workflow and automated WhatsApp notification admin portal for **Aaradhya Setu**.

## Live Links

| Service | URL | Notes |
| --- | --- | --- |
| **Frontend (Vercel)** | https://aaradhya-setu.vercel.app/ | Next.js App Router admin console |
| **Backend API (Render)** | https://aaradhya-setu.onrender.com/api | Express + TypeScript REST API |
| **Backend Health Check** | https://aaradhya-setu.onrender.com/api/health | Verifies server & MongoDB Atlas status |
| **GitHub Repository** | https://github.com/Bunny-777/AARADHYA-SETU | Monorepo (`frontend/` & `backend/`) |

> **Note:** The backend runs on Render's free tier and may take ~30–50 seconds to wake up on the first request after inactivity.

---

## Repository Structure

- [`/frontend`](./frontend) — Next.js 14 (App Router), TypeScript, Tailwind CSS, `next/font` (`Fraunces` & `Inter`), `lucide-react`
  - Routes: [`/`](./frontend/app/page.tsx), [`/bookings/[id]`](./frontend/app/bookings/%5Bid%5D/page.tsx), [`/notifications`](./frontend/app/notifications/page.tsx)
  - Shared API client: [`frontend/lib/api.ts`](./frontend/lib/api.ts)
  - Design tokens: [`frontend/tailwind.config.ts`](./frontend/tailwind.config.ts)
  - Reusable components: [`Sidebar`](./frontend/components/Sidebar.tsx), [`StatCard`](./frontend/components/StatCard.tsx), [`StatusPill`](./frontend/components/StatusPill.tsx), [`BookingsTable`](./frontend/components/BookingsTable.tsx), [`Stepper`](./frontend/components/Stepper.tsx), [`NotificationTimeline`](./frontend/components/NotificationTimeline.tsx), [`NewBookingModal`](./frontend/components/NewBookingModal.tsx), [`Toast`](./frontend/components/Toast.tsx), [`ConfirmDialog`](./frontend/components/ConfirmDialog.tsx), [`Skeleton`](./frontend/components/Skeleton.tsx)
- [`/backend`](./backend) — Node.js, Express, TypeScript, MongoDB (Mongoose), Zod, Vitest
  - Detailed API docs, curl examples & technical decisions: [`backend/README.md`](./backend/README.md)

---

## Features

### Booking Workflow & Concurrency Safety
- **4-Stage State Machine**: Bookings progress strictly in order through:
  1. `booking_confirmed`
  2. `puja_started`
  3. `puja_completed`
  4. `video_available`
- **No Skipping or Rollbacks**: `getNextStatus()` enforces single-step forward transitions; attempting to skip stages or advance past `video_available` returns `409 INVALID_TRANSITION`.
- **Race-Safe Advancement**: Uses an atomic Mongoose `findOneAndUpdate` compare-and-set query (`{ _id, status: current.status }`) combined with optional MongoDB transactions (`withOptionalTransaction`), ensuring concurrent clicks never create duplicate notifications.
- **Auto-Incrementing Booking IDs**: Atomic counter collection generates sequential `AS-1001`, `AS-1002`, … identifiers.

### Automated Notifications
- **Template Engine**: Pure string renderer (`renderTemplate`) supporting `{{devoteeName}}`, `{{pujaName}}`, `{{bookingId}}`, and `{{videoLink}}` with strict missing-field validation so `undefined` is never sent.
- **Swappable Provider Interface**: `WhatsAppProvider` interface with `MockWhatsAppProvider` (`sendWhatsAppMock`) ready to swap for Twilio or WhatsApp Business Cloud API.

### Admin Frontend
- **Dashboard (`/`)**: Live stage count cards, pipeline overview strip, clickable status filtering, 300ms debounced search (name, puja, or booking ID), server-side sorting (`createdAt`, `pujaDate`, `amount`), server-side pagination, loading skeletons, and empty states.
- **New Booking Modal**: Responsive dialog (modal on desktop, bottom sheet on mobile) with 10-digit Indian mobile validation and instant API feedback toast.
- **Booking Detail (`/bookings/[id]`)**: Full booking summary, 4-step workflow `Stepper`, `ConfirmDialog`, optimistic status advancement with automatic rollback + error toast on failure, generated video link at `video_available`, and per-booking notification timeline.
- **Notifications Log (`/notifications`)**: Searchable, stage-filterable WhatsApp dispatch history with expandable message previews and server-side pagination.
- **Unified Responsive UI**: Single responsive component set adapting between desktop sidebar/table and mobile top bar, stacked cards, and bottom tab navigation.

---

## Local Setup

### Prerequisites
- **Node.js** (v18+ / v24 tested) & **npm**
- **MongoDB** (local `mongod` on `127.0.0.1:27017` or a MongoDB Atlas URI)

### 1. Clone the Repository
```bash
git clone https://github.com/Bunny-777/AARADHYA-SETU.git
cd AARADHYA-SETU
```

### 2. Backend Setup (`/backend`)
```bash
cd backend
npm install
```

Create `backend/.env` from [`backend/.env.example`](./backend/.env.example):
```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/puja-flow
CLIENT_ORIGIN=http://localhost:3000
```

Seed the database (creates 12 bookings across all 4 stages + 27 notifications; idempotent):
```bash
npm run seed
```

Start the backend dev server (http://localhost:4000):
```bash
npm run dev
```

*(If you don't have local MongoDB installed, you can run an auto-seeded in-memory MongoDB server with `npm run dev:memory`.)*

Run backend tests (Vitest + `mongodb-memory-server`):
```bash
npm test
```

### 3. Frontend Setup (`/frontend`)
Open a second terminal:
```bash
cd frontend
npm install
```

Create `frontend/.env.local` for local development (by default without `.env.local`, [`frontend/lib/api.ts`](./frontend/lib/api.ts) targets the deployed Render backend):
```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Start the Next.js dev server (http://localhost:3000):
```bash
npm run dev
```

---

## API Overview

Base path: `/api` (full curl examples in [`backend/README.md`](./backend/README.md))

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service and database health check |
| `GET` | `/api/stats` | Booking counts per stage, total bookings, total notifications |
| `GET` | `/api/bookings` | List bookings (`search`, `status`, `sort`, `order`, `page`, `limit`) |
| `POST` | `/api/bookings` | Create booking (`Zod` validated) + initial confirmation notification |
| `GET` | `/api/bookings/:id` | Fetch booking by Mongo `_id` or `bookingId` (`AS-1001`) |
| `POST` | `/api/bookings/:id/advance` | Advance booking one stage, save notification, send mock WhatsApp |
| `GET` | `/api/bookings/:id/notifications` | Notification history for a single booking |
| `GET` | `/api/notifications` | Paginated global notification log (`search`, `status`, `page`, `limit`) |

---

## Deployment Architecture

- **Database**: MongoDB Atlas (`puja-flow` database)
- **Backend (Render)**: Root directory `backend/`, build `npm install --include=dev && npm run build`, start `npm start`, env vars `NODE_ENV=production`, `MONGODB_URI`, `CLIENT_ORIGIN=https://aaradhya-setu.vercel.app`
- **Frontend (Vercel)**: Root directory `frontend/`, env var `NEXT_PUBLIC_API_URL=https://aaradhya-setu.onrender.com/api`
