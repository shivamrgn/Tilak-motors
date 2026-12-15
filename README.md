# TilakMotors — Customer-Facing Website

Mobile-first, SEO-friendly customer website for **TilakMotors** (*"Aapka Maal, Hamari Zimmedari"*), an All-India transport and logistics business operating owned and attached trucks.

## Tech Stack
- **Frontend:** React 18, Vite, React Router v6, Tailwind CSS
- **UI & Forms:** Lucide React icons, Framer Motion, React Hook Form
- **SEO & Networking:** React Helmet Async, Axios (with standalone mock fallback in `src/mocks`)

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables (optional)**
   Copy `.env.example` to `.env` and update values when connecting to a live backend:
   ```bash
   cp .env.example .env
   ```
   - `VITE_API_URL` — REST API base URL (e.g. `http://localhost:5000/api`). If omitted or unreachable, the app automatically falls back to `src/mocks/data.js`.
   - `VITE_WHATSAPP_NUMBER` — WhatsApp number with country code, digits only (e.g. `919876543210`).
   - `VITE_PHONE` — Phone number for `tel:` links (e.g. `+919876543210`).
   - `VITE_MAPS_EMBED_URL` — Google Maps embed iframe URL.

3. **Run development server**
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — Start Vite dev server
- `npm run build` — Build production bundle into `dist/`
- `npm run preview` — Preview production build locally

## Folder Structure
```text
public/
  images/trucks/        # Local SVG vehicle illustrations
  favicon.svg
  og-placeholder.svg
  robots.txt
  sitemap.xml
src/
  components/
    common/             # BookingCTA, ErrorBoundary, SEO, WhatsAppFloat
    fleet/              # TruckCard
    home/               # HeroSection, QuickQuoteStrip, HowItWorks, WhyChooseUs, FaqAccordion
    layout/             # Navbar, Footer, Layout
    ui/                 # Skeleton loaders
  config/
    site.js             # Single source of truth for all business details
  hooks/
    useToast.jsx        # Toast notification provider & hook
  mocks/
    data.js             # Mock trucks, tracking (TRK2026001), testimonials, FAQs, services, team
  pages/
    Home.jsx            # /
    Fleet.jsx           # /fleet
    FleetDetail.jsx     # /fleet/:id
    Services.jsx        # /services
    Tracking.jsx        # /track
    About.jsx           # /about
    Contact.jsx         # /contact
    Booking.jsx         # /book (route + prefill handoff for Booking System)
    NotFound.jsx        # *
  services/
    api.js              # Axios instance & fallback helpers
    fleetService.js     # GET /api/trucks, GET /api/trucks/:id
    trackingService.js  # GET /api/shipments/track/:trackingId
    contactService.js   # POST /api/contact
  utils/
    formatters.js       # Registration masking, dimensions & date formatting
```

## How to Edit Business Details
All business details — business name, tagline, phone, WhatsApp, email, address, working hours, stats, major routes, and social links — live in a **single file**:

- [`src/config/site.js`](src/config/site.js)

Edit `siteConfig` there (and `.env` if overriding `VITE_PHONE`, `VITE_WHATSAPP_NUMBER`, or `VITE_MAPS_EMBED_URL`) and the entire website updates automatically.

## Admin Dashboard (`/admin`)

- **Login URL:** `/admin/login`
- **Default Seed Credentials:**
  - Owner: `admin@tilakmotors.example` / `ChangeMe@123` (prompts password change on first login)
  - Staff: `staff@tilakmotors.example` / `Staff@1234`

### Owner Quick User Guide
1. **Add a Truck:** Go to **Trucks** → **Add Truck**, enter registration number, capacity, ownership (`Owned`/`Attached`), and toggle **Show on public website**.
2. **Send a Quote:** Open **Bookings** (or click **Send Quote** from Dashboard) → review route/goods → enter itemized charges or use the rate card hint → click **Save & Send Quote** or share via WhatsApp.
3. **Assign & Track Shipment:** Once a booking is **Confirmed**, click **Assign Truck & Driver** to generate a Tracking ID (`TRK...`). Then update transit milestones (**Goods Picked Up → In Transit → Delivered**) under **Shipments**.

