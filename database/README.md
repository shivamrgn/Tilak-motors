# TilakMotors — Database Schema & Data Layer (CommonJS)

MongoDB 6+ / Mongoose 8 CommonJS data layer for TilakMotors (`tilakmotors`).

## Scripts
- `npm run seed` — Seed sample data (refuses to run when `NODE_ENV=production`)
- `npm run ensure-indexes` — Sync all Mongoose indexes across all 13 models
- `npm test` — Run Jest schema, concurrency, payment, transition, and soft-delete tests

## Folder Structure
- `src/models/` — `User`, `Truck`, `Driver`, `Booking`, `Quote`, `Shipment`, `Payment`, `RateCard`, `Notification`, `AuditLog`, `ContactMessage`, `Counter`, `Customer`
- `src/utils/nextId.js` — Atomic sequential ID generators (`bookingId`, `quoteId`, `trackingId`)
- `src/utils/transitions.js` — Allowed booking status transitions and `canTransition(from, to)`
- `src/config/db.js` — Connection, retry, and graceful shutdown
- `src/jobs/quoteExpiryCron.js` — Daily `00:05` IST `node-cron` job for expiring stale `Sent` quotes
- `docs/ERD.md` — Mermaid ERD diagram
