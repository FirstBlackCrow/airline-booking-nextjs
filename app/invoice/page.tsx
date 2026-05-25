"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

type Booking = {
  bookingRef: string;
  passengerName: string;
  passengerEmail: string;
  createdAt: string;
  status: string;
  flight: {
    flightNumber: string;
    originLabel: string;
    destLabel: string;
    departureLocal: string;
    arrivalLocal: string;
    aircraft: string;
    price: number;
  } | null;
};

function InvoiceInner() {
  const searchParams = useSearchParams();
  const ref = searchParams.get("ref") || "";
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadBooking() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/bookings/${encodeURIComponent(ref)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Booking not found.");
        if (!ignore) setBooking(data);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Booking not found.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    if (ref) loadBooking();
    else {
      setError("Missing booking reference.");
      setLoading(false);
    }
    return () => { ignore = true; };
  }, [ref]);

  if (loading) return <div className="card text-slate-600">Loading invoice...</div>;

  if (error || !booking || !booking.flight) {
    return (
      <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
        <h1 className="text-2xl font-bold">Invoice not found</h1>
        <p className="mt-2">{error || "Booking not found."}</p>
        <Link className="btn-secondary mt-5" href="/">Back Home</Link>
      </div>
    );
  }

  const created = new Date(booking.createdAt).toLocaleString();

  return (
    <section className={`mx-auto max-w-3xl rounded-3xl border p-8 shadow-sm ${booking.status === "confirmed" ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="pill">Invoice / Confirmation</span>
          <h1 className="mt-4 text-3xl font-black text-slate-950">Booking {booking.bookingRef}</h1>
          <p className="mt-2 text-slate-600">Created: {created}</p>
        </div>
        <p className="text-3xl font-black text-emerald-700">NZ${booking.flight.price.toFixed(0)}</p>
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-white/70 bg-white">
        <table className="w-full border-collapse text-left">
          <tbody className="divide-y divide-slate-100">
            <tr><th className="w-36 p-4 text-sm uppercase tracking-wide text-slate-500">Passenger</th><td className="p-4">{booking.passengerName}<br /><span className="text-slate-500">{booking.passengerEmail}</span></td></tr>
            <tr><th className="p-4 text-sm uppercase tracking-wide text-slate-500">Status</th><td className="p-4 capitalize">{booking.status}</td></tr>
            <tr><th className="p-4 text-sm uppercase tracking-wide text-slate-500">Flight</th><td className="p-4">{booking.flight.flightNumber} · {booking.flight.aircraft}</td></tr>
            <tr><th className="p-4 text-sm uppercase tracking-wide text-slate-500">Route</th><td className="p-4">{booking.flight.originLabel}<br />→ {booking.flight.destLabel}</td></tr>
            <tr><th className="p-4 text-sm uppercase tracking-wide text-slate-500">Departure</th><td className="p-4">{booking.flight.departureLocal}</td></tr>
            <tr><th className="p-4 text-sm uppercase tracking-wide text-slate-500">Arrival</th><td className="p-4">{booking.flight.arrivalLocal}</td></tr>
            <tr><th className="p-4 text-sm uppercase tracking-wide text-slate-500">Total</th><td className="p-4 font-bold">NZ${booking.flight.price.toFixed(0)}</td></tr>
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link className="btn-primary" href={`/my-bookings?email=${encodeURIComponent(booking.passengerEmail)}`}>View My Bookings</Link>
        <Link className="btn-secondary" href="/search">Book Another Flight</Link>
      </div>
    </section>
  );
}

export default function InvoicePage() {
  return (
    <Suspense fallback={<div className="card text-slate-600">Loading...</div>}>
      <InvoiceInner />
    </Suspense>
  );
}
