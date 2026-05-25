"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

type Schedule = {
  _id: string;
  flightNumber: string;
  origin: string;
  dest: string;
  departureLocal: string;
  arrivalLocal: string;
  originLabel: string;
  destLabel: string;
  aircraft: string;
  capacity: number;
  seatsLeft: number;
  price: number;
};

function BookInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const scheduleId = searchParams.get("scheduleId") || "";

  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [passengerName, setPassengerName] = useState("");
  const [passengerEmail, setPassengerEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadSchedule() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/schedules/${scheduleId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Schedule not found.");
        if (!ignore) setSchedule(data);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Schedule not found.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    if (scheduleId) loadSchedule();
    else {
      setError("Missing scheduleId.");
      setLoading(false);
    }
    return () => { ignore = true; };
  }, [scheduleId]);

  async function submitBooking(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scheduleId, passengerName, passengerEmail }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Booking failed.");
      router.push(`/invoice?ref=${encodeURIComponent(data.bookingRef)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Booking failed.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <div className="card text-slate-600">Loading flight...</div>;

  if (error && !schedule) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
        <h1 className="text-2xl font-bold">Booking error</h1>
        <p className="mt-2">{error}</p>
        <Link className="btn-secondary mt-5" href="/search">Back to Search</Link>
      </div>
    );
  }

  if (!schedule) return null;

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-3xl font-black text-slate-950">Make a Booking</h1>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          <div>
            <span className="pill">{schedule.flightNumber}</span>
            <h2 className="mt-3 text-2xl font-bold">{schedule.origin} → {schedule.dest}</h2>
            <p className="mt-1 text-slate-600">{schedule.aircraft}</p>
          </div>
          <div>
            <p className="font-bold">Depart</p>
            <p className="mt-1 text-slate-700">{schedule.departureLocal}</p>
          </div>
          <div>
            <p className="font-bold">Arrive</p>
            <p className="mt-1 text-slate-700">{schedule.arrivalLocal}</p>
          </div>
        </div>
        <p className="mt-6">
          <span className="text-3xl font-black text-emerald-700">NZ${schedule.price.toFixed(0)}</span>
          <span className="ml-2 text-slate-600">· {schedule.seatsLeft} seat(s) left</span>
        </p>
      </section>

      <section className="card">
        <form onSubmit={submitBooking} className="space-y-5">
          {error && <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="label">Passenger name</label>
              <input className="input" value={passengerName} onChange={(e) => setPassengerName(e.target.value)} required placeholder="e.g. Mr Ojas Naik" />
            </div>
            <div>
              <label className="label">Email</label>
              <input className="input" type="email" value={passengerEmail} onChange={(e) => setPassengerEmail(e.target.value)} required placeholder="name@example.com" />
            </div>
          </div>
          <button className="btn-primary" type="submit" disabled={submitting}>{submitting ? "Processing..." : "Confirm Booking"}</button>
        </form>
      </section>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="card text-slate-600">Loading...</div>}>
      <BookInner />
    </Suspense>
  );
}
