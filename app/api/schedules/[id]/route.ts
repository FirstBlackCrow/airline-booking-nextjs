import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";
import { serializeSchedule } from "@/lib/format";
import { validateObjectId } from "@/lib/validation";
import type { ScheduleDocument } from "@/lib/types";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  try {
    const scheduleId = validateObjectId(params.id);
    const db = await getDb();
    const schedule = await db.collection<ScheduleDocument>("schedules").findOne({ _id: scheduleId });

    if (!schedule) {
      return NextResponse.json({ error: "Schedule not found." }, { status: 404 });
    }

    return NextResponse.json(serializeSchedule(schedule as ScheduleDocument & { _id: unknown }));
  } catch (err) {
    return NextResponse.json({ error: err instanceof Error ? err.message : "Invalid request." }, { status: 400 });
  }
}
