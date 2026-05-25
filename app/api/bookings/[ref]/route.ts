import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { serializeBookingWithFlight } from "@/lib/format";
import type { BookingDocument, ScheduleDocument } from "@/lib/types";

export async function GET(_req: Request, { params }: { params: { ref: string } }) {
  try {
    const ref = decodeURIComponent(params.ref).trim().toUpperCase();
    const db = await getDb();

    const booking = await db.collection<BookingDocument>("bookings").findOne({ bookingRef: ref });
    if (!booking) {
      return NextResponse.json({ error: "Not found." }, { status: 404 });
    }

    const schedule = await db.collection<ScheduleDocument>("schedules").findOne({ _id: booking.scheduleId });
    return NextResponse.json(serializeBookingWithFlight(
      booking as BookingDocument & { _id: unknown },
      schedule as (ScheduleDocument & { _id: unknown }) | null,
    ));
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Server error." }, { status: 500 });
  }
}
