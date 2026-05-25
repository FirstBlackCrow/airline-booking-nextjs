import { config } from "dotenv";

config({ path: ".env.local" });
config();
import { fromZonedTime } from "date-fns-tz";
import { MongoClient } from "mongodb";
import { AIRPORTS } from "../lib/airports";
import { FLIGHT_RULES } from "../lib/flightRules";
import type { ScheduleDocument } from "../lib/types";

function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60_000);
}

function mondayBasedWeekday(date: Date) {
  // JavaScript: Sunday = 0, Monday = 1, ..., Saturday = 6.
  // This project uses Monday = 1, ..., Sunday = 7.
  const jsDay = date.getUTCDay();
  return jsDay === 0 ? 7 : jsDay;
}

function toDateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

async function main() {
  const uri = process.env.MONGODB_URI;
  const dbName = process.env.MONGODB_DB || "airline";

  if (!uri) {
    throw new Error("MONGODB_URI is missing. Create .env.local or set the environment variable before running the seed script.");
  }

  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(dbName);

  try {
    await db.collection("bookings").deleteMany({});
    await db.collection("schedules").deleteMany({});
    await db.collection("passengers").deleteMany({});
    await db.collection("airports").deleteMany({});

    await db.collection("airports").insertMany(Object.values(AIRPORTS));

    const start = new Date("2026-06-01T00:00:00.000Z");
    const totalDays = 42; // six weeks, more than one week as required
    const schedules: ScheduleDocument[] = [];

    for (let offset = 0; offset < totalDays; offset += 1) {
      const current = new Date(start.getTime() + offset * 24 * 60 * 60 * 1000);
      const weekday = mondayBasedWeekday(current);
      const dateText = toDateOnly(current);

      for (const rule of FLIGHT_RULES) {
        if (!rule.weekdays.includes(weekday)) continue;

        const originTimezone = AIRPORTS[rule.origin].timezone;
        const departureUtc = fromZonedTime(`${dateText}T${rule.depart}:00.000`, originTimezone);
        const arrivalUtc = addMinutes(departureUtc, rule.durationMinutes);

        schedules.push({
          flightNumber: rule.flightNumber,
          origin: rule.origin,
          dest: rule.dest,
          departureDateTime: departureUtc,
          arrivalDateTime: arrivalUtc,
          aircraft: rule.aircraft,
          capacity: rule.capacity,
          bookedCount: 0,
          price: rule.price,
        });
      }
    }

    schedules.sort((a, b) => a.departureDateTime.getTime() - b.departureDateTime.getTime());
    await db.collection<ScheduleDocument>("schedules").insertMany(schedules);

    await db.collection("schedules").createIndex({ origin: 1, dest: 1, departureDateTime: 1 });
    await db.collection("bookings").createIndex({ bookingRef: 1 }, { unique: true });
    await db.collection("bookings").createIndex({ passengerEmail: 1, status: 1 });
    await db.collection("passengers").createIndex({ email: 1 }, { unique: true });

    console.log(`Seeded ${schedules.length} schedules into database '${dbName}'.`);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
