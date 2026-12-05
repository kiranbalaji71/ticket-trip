# TicketTrip

A travel and exploration app for discovering destination cities, browsing adventures in each city, and booking reservations.

> Live demo: [https://ticket-trip.vercel.app/](https://ticket-trip.vercel.app/)

## Features

- Browse a curated grid of destination cities on the home page.
- Explore adventures filtered by category and duration.
- View adventure details with an image carousel and pricing.
- Book a reservation with name, travel date, and number of people.
- Review all reservations in a sortable, paginated table.
- Generate random adventures for a city (demo data).

## Tech Stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19 and TypeScript
- [Tailwind CSS v4](https://tailwindcss.com)
- [MongoDB](https://www.mongodb.com) via the official driver (`lib/mongodb.ts`)
- [Axios](https://axios-http.com) for API calls with a small SWR-style cache (`lib/api.ts`)
- [dayjs](https://day.js.org) for date/time handling
- [nanoid](https://github.com/ai/nanoid) for ID generation
- pnpm

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm
- A MongoDB connection string

### Setup

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Create a `.env.local` file in the project root and add your MongoDB URI:

   ```bash
   MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>/<db>"
   ```

3. Start the development server:

   ```bash
   pnpm dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Scripts

```bash
pnpm dev     # start the development server
pnpm build   # create a production build
pnpm start   # serve the production build
pnpm lint    # run ESLint
```

## Project Structure

```
app/
  page.tsx                  # home: hero + city grid
  adventures/page.tsx       # adventure list with category/duration filters
  adventures/[id]/page.tsx  # adventure detail + reservation form
  reservations/page.tsx     # reservations table
  api/                      # route handlers
components/
  home/                     # Hero, CityGrid, CityCard
  adventure/                # AdventureGrid, AdventureCard
  layout/                   # Navbar, Footer
  reservation/              # ReservationForm + form hook
  ui/                       # Carousel, DataTable
data/
  random_data.ts            # random names/images used for generated adventures
lib/
  api.ts                    # client-side fetch helpers + cache
  mongodb.ts                # MongoDB client (reused in development)
types/
  ticket-trip.ts            # shared domain types
```

## API Routes

| Route                    | Method | Params / body                       | Returns                                 |
| ------------------------ | ------ | ----------------------------------- | --------------------------------------- |
| `/api/cities`            | GET    | —                                   | `City[]`                                |
| `/api/adventures`        | GET    | `?city=`, `?category=`, `?duration=`| `{ adventures, filters }`               |
| `/api/adventures/detail` | GET    | `?adventure=` (adventure id)        | `AdventureDetail`                       |
| `/api/adventures/new`    | POST   | `{ city }`                          | `{ success, adventure }`                |
| `/api/reservations`      | GET    | —                                   | `Reservation[]`                         |
| `/api/reservations/new`  | POST   | `{ name, date, person, adventure }` | `{ success }`                           |

## Data Model

The app uses a MongoDB database named `tickettrip` with these collections:

- `cities` — `{ id, city, description, image }`; `id` is a URL-friendly slug.
- `adventures` — grouped per city: `{ id: <city id>, adventures: Adventure[] }`.
- `details` — full adventure details keyed by adventure `id` (images, content, availability, `costPerHead`).
- `reservations` — created bookings with customer, date, people, price, and timestamp.

## Conventions

- Client components declare `"use client"`; other components stay server components.
- Client data fetching goes through `lib/api.ts` — avoid calling `fetch("/api/...")` directly.
- Import shared types from `@/types/ticket-trip`; the `@/` alias maps to the repo root.
- Use `next/link` for navigation (anchors only for in-page `#hash` targets).
- Query params are lowercase URL slugs; display names come from `city.city`.

## Deployment

The app is deployed on [Vercel](https://vercel.com). Set `MONGODB_URI` in the Vercel project's environment variables, then deploy.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [MongoDB Node.js Driver Documentation](https://www.mongodb.com/docs/drivers/node/)
