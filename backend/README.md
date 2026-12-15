# TilakMotors Booking System — Backend API

Node.js + Express + MongoDB (Mongoose) backend for the TilakMotors booking enquiry, quote workflow, truck assignment, and notification system.

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
3. Seed sample data (8 bookings across all statuses + sample quote):
   ```bash
   npm run seed
   ```
4. Start the server:
   ```bash
   npm run dev
   ```
5. Run unit/integration tests:
   ```bash
   npm test
   ```

## Status Flow

```mermaid
flowchart LR
  A[Enquiry Received] --> B[Quote Sent]
  A --> R[Rejected]
  A --> C[Cancelled]
  B --> D[Confirmed]
  B --> R
  B --> C
  B --> E[Expired]
  D --> F[Truck Assigned]
  D --> C
  F --> G[Picked Up]
  F --> C
  G --> H[In Transit]
  H --> I[Delivered]
```

## API Endpoints

### Public
- `POST /api/bookings` (`multipart/form-data`, max 5 photos × 5 MB, rate-limited 5 req/IP/hour) → `{ success, data: { bookingId } }`
- `GET /api/bookings/status?bookingId=&mobile=` → `{ success, data: { bookingId, status, quote, trackingId } }`
- `POST /api/quotes/:quoteId/respond` (`{ mobile, action: "accept"|"reject", reason? }`) → Updates Quote & Booking status

### Admin (requires `Authorization: Bearer <JWT>` with role `admin` or `staff`)
- `GET /api/admin/bookings?status=&search=&from=&to=&page=&limit=`
- `GET /api/admin/bookings/:id`
- `PATCH /api/admin/bookings/:id/status` (`{ status, note }`)
- `POST /api/admin/bookings/:id/quote` (`{ amount, breakdown, validUntil, note }`)
- `PATCH /api/admin/bookings/:id/assign` (`{ truckId, driverId }`)
