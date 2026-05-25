import { formatInTimeZone, fromZonedTime } from "date-fns-tz";
import { AIRPORTS, airportLabel } from "./airports";
import type { ScheduleDocument, BookingDocument } from "./types";

export function formatLocal(value: Date | string, airportCode: string): string {
  const airport = AIRPORTS[airportCode as keyof typeof AIRPORTS];
  const zone = airport?.timezone || "UTC";
  return formatInTimeZone(new Date(value), zone, "yyyy-MM-dd HH:mm zzz");
}

export function localDateRangeToUtc(date1: string, date2: string, origin: string) {
  const airport = AIRPORTS[origin as keyof typeof AIRPORTS];
  const zone = airport?.timezone || "UTC";
  const start = fromZonedTime(`${date1}T00:00:00.000`, zone);
  const end = fromZonedTime(`${date2}T23:59:59.999`, zone);
  return { start, end };
}

export function serializeSchedule(schedule: ScheduleDocument & { _id: unknown }) {
  return {
    ...schedule,
    _id: String(schedule._id),
    departureDateTime: schedule.departureDateTime.toISOString(),
    arrivalDateTime: schedule.arrivalDateTime.toISOString(),
    seatsLeft: schedule.capacity - schedule.bookedCount,
    originLabel: airportLabel(schedule.origin),
    destLabel: airportLabel(schedule.dest),
    departureLocal: formatLocal(schedule.departureDateTime, schedule.origin),
    arrivalLocal: formatLocal(schedule.arrivalDateTime, schedule.dest),
  };
}

export function serializeBookingWithFlight(
  booking: BookingDocument & { _id: unknown },
  flight: (ScheduleDocument & { _id: unknown }) | null
) {
  return {
    ...booking,
    _id: String(booking._id),
    scheduleId: String(booking.scheduleId),
    createdAt: booking.createdAt.toISOString(),
    flight: flight ? serializeSchedule(flight) : null,
  };
}
