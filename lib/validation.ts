import { ObjectId } from "mongodb";
import { isAirportCode } from "./airports";

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email: string | null | undefined): email is string {
  return Boolean(email && EMAIL_RE.test(email.trim()));
}

export function validateScheduleSearchParams(params: {
  orig: string | null;
  dest: string | null;
  date1: string | null;
  date2: string | null;
}) {
  const orig = (params.orig || "").trim().toUpperCase();
  const dest = (params.dest || "").trim().toUpperCase();
  const date1 = (params.date1 || "").trim();
  const date2 = (params.date2 || "").trim();

  if (!isAirportCode(orig) || !isAirportCode(dest)) {
    throw new Error("Invalid origin or destination airport.");
  }
  if (orig === dest) {
    throw new Error("Origin and destination must be different.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date1) || !/^\d{4}-\d{2}-\d{2}$/.test(date2)) {
    throw new Error("Invalid date format. Use YYYY-MM-DD.");
  }
  if (new Date(date1) > new Date(date2)) {
    throw new Error("Start date cannot be later than end date.");
  }

  return { orig, dest, date1, date2 };
}

export function validateObjectId(value: string | null | undefined) {
  if (!value || !ObjectId.isValid(value)) {
    throw new Error("Invalid scheduleId.");
  }
  return new ObjectId(value);
}
