import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { localDateRangeToUtc, serializeSchedule } from "@/lib/format";
import { validateScheduleSearchParams } from "@/lib/validation";
import type { ScheduleDocument } from "@/lib/types";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const { orig, dest, date1, date2 } = validateScheduleSearchParams({
      orig: searchParams.get("orig"),
      dest: searchParams.get("dest"),
      date1: searchParams.get("date1"),
      date2: searchParams.get("date2"),
    });

    const { start, end } = localDateRangeToUtc(date1, date2, orig);
    const db = await getDb();

    const schedules = await db.collection<ScheduleDocument>("schedules")
      .find({
        origin: orig,
        dest,
        departureDateTime: { $gte: start, $lte: end },
      })
      .sort({ departureDateTime: 1 })
      .toArray();

    return NextResponse.json(schedules.map((schedule) => serializeSchedule(schedule as ScheduleDocument & { _id: unknown })));
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Invalid request." }, { status: 400 });
  }
}
