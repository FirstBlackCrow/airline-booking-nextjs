import { NextRequest, NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { v4 as uuidv4 } from "uuid";
import { getDb } from "@/lib/mongodb";
import { serializeBookingWithFlight } from "@/lib/format";
import { validateEmail, validateObjectId } from "@/lib/validation";
import type { BookingDocument, PassengerDocument, ScheduleDocument } from "@/lib/types";

function bookingRef() {
  return "BK-" + uuidv4().replace(/-/g, "").slice(0, 8).toUpperCase();
}

export async function GET(req: NextRequest) {
  try {
    const email = (req.nextUrl.searchParams.get("email") || "").trim().toLowerCase();
    if (!validateEmail(email)) {
      return NextResponse.json({ error: "Valid email required." }, { status: 400 });
    }

    const db = await getDb();
    const bookings = await db.collection<BookingDocument>("bookings")
      .find({ passengerEmail: email, status: "confirmed" })
      .sort({ createdAt: -1 })
      .toArray();

    const scheduleIds = bookings.map((booking) => booking.scheduleId);
    const schedules = await db.collection<ScheduleDocument>("schedules")
      .find({ _id: { $in: scheduleIds } })
      .toArray();

    const scheduleMap = new Map(schedules.map((schedule) => [String(schedule._id), schedule]));
    const result = bookings.map((booking) => serializeBookingWithFlight(
      booking as BookingDocument & { _id: unknown },
      (scheduleMap.get(String(booking.scheduleId)) || null) as (ScheduleDocument & { _id: unknown }) | null,
    ));

    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Server error." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const scheduleId = validateObjectId(String(body.scheduleId || ""));
    const passengerName = String(body.passengerName || "").trim();
    const passengerEmail = String(body.passengerEmail || "").trim().toLowerCase();

    if (!passengerName) {
      return NextResponse.json({ error: "Passenger name is required." }, { status: 400 });
    }
    if (!validateEmail(passengerEmail)) {
      return NextResponse.json({ error: "Invalid passenger email." }, { status: 400 });
    }

    const db = await getDb();
    const schedules = db.collection<ScheduleDocument>("schedules");
    const bookings = db.collection<BookingDocument>("bookings");
    const passengers = db.collection<PassengerDocument>("passengers");

    const currentSchedule = await schedules.findOne({ _id: scheduleId });
    if (!currentSchedule) {
      return NextResponse.json({ error: "Schedule not found." }, { status: 404 });
    }

    if (currentSchedule.bookedCount >= currentSchedule.capacity) {
      return NextResponse.json({ error: "Flight full." }, { status: 409 });
    }

    const updatedSchedule = await schedules.findOneAndUpdate(
      { _id: scheduleId, bookedCount: { $lt: currentSchedule.capacity } },
      { $inc: { bookedCount: 1 } },
      { returnDocument: "after" },
    );

    if (!updatedSchedule) {
      return NextResponse.json({ error: "Flight full." }, { status: 409 });
    }

    let ref = bookingRef();
    let insertedBooking: BookingDocument & { _id: ObjectId } | null = null;

    for (let attempt = 0; attempt < 10; attempt += 1) {
      try {
        const booking: BookingDocument = {
          bookingRef: ref,
          scheduleId,
          passengerName,
          passengerEmail,
          createdAt: new Date(),
          status: "confirmed",
        };
        const insertResult = await bookings.insertOne(booking);
        insertedBooking = { ...booking, _id: insertResult.insertedId };
        break;
      } catch (err: any) {
        if (err?.code === 11000) {
          ref = bookingRef();
          continue;
        }
        await schedules.updateOne({ _id: scheduleId }, { $inc: { bookedCount: -1 } });
        throw err;
      }
    }

    if (!insertedBooking) {
      await schedules.updateOne({ _id: scheduleId }, { $inc: { bookedCount: -1 } });
      return NextResponse.json({ error: "Could not generate a unique booking reference." }, { status: 500 });
    }

    await passengers.updateOne(
      { email: passengerEmail },
      { $set: { name: passengerName, updatedAt: new Date() }, $setOnInsert: { email: passengerEmail, createdAt: new Date() } },
      { upsert: true },
    );

    const result = serializeBookingWithFlight(insertedBooking, updatedSchedule as ScheduleDocument & { _id: unknown });
    return NextResponse.json({ ...result, bookingRef: ref }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Invalid request." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const ref = (req.nextUrl.searchParams.get("ref") || "").trim().toUpperCase();
    const email = (req.nextUrl.searchParams.get("email") || "").trim().toLowerCase();

    if (!ref || !validateEmail(email)) {
      return NextResponse.json({ error: "Booking reference and valid email are required." }, { status: 400 });
    }

    const db = await getDb();
    const bookings = db.collection<BookingDocument>("bookings");
    const schedules = db.collection<ScheduleDocument>("schedules");

    const booking = await bookings.findOne({ bookingRef: ref, passengerEmail: email, status: "confirmed" });
    if (!booking) {
      return NextResponse.json({ error: "Booking not found or already cancelled." }, { status: 404 });
    }

    await bookings.updateOne({ _id: booking._id }, { $set: { status: "cancelled" } });
    await schedules.updateOne(
      { _id: booking.scheduleId, bookedCount: { $gt: 0 } },
      { $inc: { bookedCount: -1 } },
    );

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Invalid request." }, { status: 400 });
  }
}
