# Airline Booking System - Next.js Version

This project is a Next.js + MongoDB Atlas implementation of the Dairy Flat Air online booking system. It was split from the original Python/Flask single-file version into Next.js pages, API route handlers, a MongoDB connection module, and a seed script.

## Main features

- Landing page
- Flight search by origin, destination, and real calendar date range
- Scheduled flight results with remaining seats
- Booking creation with a unique booking reference
- Full-flight protection using an atomic MongoDB update
- Invoice / confirmation page
- Passenger booking lookup by email
- Booking cancellation with seat release
- Six weeks of seeded schedule data
- Time zone handling for New Zealand, Sydney, and the Chatham Islands

## Project structure

```text
app/page.tsx                      Landing page
app/search/page.tsx                Flight search page
app/flights/page.tsx               Flight results page
app/book/new/page.tsx              Booking form page
app/invoice/page.tsx               Invoice page
app/my-bookings/page.tsx           Passenger bookings page

app/api/schedules/route.ts         Search schedules API
app/api/schedules/[id]/route.ts    Fetch one schedule by ID
app/api/bookings/route.ts          Create / query / cancel bookings API
app/api/bookings/[ref]/route.ts    Fetch booking details by booking reference

lib/mongodb.ts                     MongoDB connection pool
lib/airports.ts                    Airport metadata
lib/flightRules.ts                 Weekly flight rules
lib/format.ts                      Date/time and serialization helpers
lib/validation.ts                  API validation helpers
scripts/seed-flights.ts            MongoDB seed script
```

## Local setup

Install dependencies:

```bash
npm install
```

Create `.env.local` in the project root:

```env
MONGODB_URI=mongodb+srv://airline_user:YOUR_PASSWORD@cluster0.xxxxx.mongodb.net/airline?retryWrites=true&w=majority&appName=Cluster0
MONGODB_DB=airline
```

Seed the MongoDB Atlas database:

```bash
npm run seed
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Recommended demo flow

1. Open the landing page.
2. Go to **Search Flights**.
3. Search `NZNE -> YSSY` from `2026-06-01` to `2026-07-12`.
4. Select a flight and create a booking.
5. Check the invoice page and copy the booking reference.
6. Open **My Bookings** and search by the same email.
7. Cancel the booking.
8. Search the same flight again and verify that the remaining seat count increases by 1.

## Deployment to Vercel

1. Push this project to GitHub.
2. Import the repository into Vercel.
3. Add the following Environment Variables in Vercel:

```text
MONGODB_URI
MONGODB_DB
```

4. Deploy the project.
5. Submit the Vercel URL in the assignment comment field.
