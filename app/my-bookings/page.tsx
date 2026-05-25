"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type Booking = {
  bookingRef: string;
  passengerName: string;
  passengerEmail: string;
  status: string;
  flight: {
    flightNumber: string;
    origin: string;
    dest: string;
    departureLocal: string;
    arrivalLocal: string;
    aircraft: string;
    price: number;
  } | null;
};

function MyBookingsInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialEmail = searchParams.get("email") || "";

  const [email, setEmail] = useState(initialEmail);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searched, setSearched] = useState(Boolean(initialEmail));
  const [loading, setLoading] = useState(false);
  const [cancelingRef, setCancelingRef] = useState("");
  const [error, setError] = useState("");

  async function loadBookings(targetEmail: string) {
    setLoading(true);
    setError("");
    setSearched(true);
    try {
      const res = await fetch(`/api/bookings?email=${encodeURIComponent(targetEmail)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load bookings.");
      setBookings(data);
    } catch (err) {
      setBookings([]);
      setError(err instanceof Error ? err.message : "Could not load bookings.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (initialEmail) loadBookings(initialEmail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialEmail]);

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(`/my-bookings?email=${encodeURIComponent(email)}`);
    await loadBookings(email);
  }

  async function cancelBooking(ref: string) {
    if (!window.confirm(`Cancel booking ${ref}?`)) return;
    setCancelingRef(ref);
    setError("");
    try {
      const res = await fetch(`/api/bookings?ref=${encodeURIComponent(ref)}&email=${encodeURIComponent(email)}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Cancellation failed.");
      await loadBookings(email);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Cancellation failed.");
    } finally {
      setCancelingRef("");
    }
  }

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-3xl font-black text-slate-950">My Bookings</h1>
        <p className="mt-2 text-slate-600">Enter the passenger email address used during booking.</p>
        <form onSubmit={handleSearch} className="mt-6 grid gap-5 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="name@example.com" />
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>{loading ? "Searching..." : "Search Bookings"}</button>
        </form>
      </section>

      {error && <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">{error}</div>}
      {loading && <div className="card text-slate-600">Loading bookings...</div>}

      {!loading && searched && !error && bookings.length === 0 && (
        <div className="card">
          <h2 className="text-xl font-bold">No active bookings found</h2>
          <p className="mt-2 text-slate-600">Check the email address or make a new booking.</p>
        </div>
      )}

      {!loading && bookings.map((booking) => booking.flight && (
        <article key={booking.bookingRef} className="card">
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <span className="pill">{booking.bookingRef}</span>
              <h2 className="mt-3 text-2xl font-bold">{booking.flight.flightNumber}: {booking.flight.origin} → {booking.flight.dest}</h2>
              <p className="mt-1 text-slate-600">{booking.flight.aircraft}</p>
            </div>
            <div>
              <p className="font-bold">Depart</p>
              <p className="mt-1 text-slate-700">{booking.flight.departureLocal}</p>
              <p className="mt-4 font-bold">Arrive</p>
              <p className="mt-1 text-slate-700">{booking.flight.arrivalLocal}</p>
            </div>
            <div>
              <p className="font-bold">Total</p>
              <p className="mt-1 text-3xl font-black text-emerald-700">NZ${booking.flight.price.toFixed(0)}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-5">
            <Link className="btn-secondary" href={`/invoice?ref=${encodeURIComponent(booking.bookingRef)}`}>Invoice</Link>
            <button className="btn-danger" disabled={cancelingRef === booking.bookingRef} onClick={() => cancelBooking(booking.bookingRef)}>
              {cancelingRef === booking.bookingRef ? "Cancelling..." : "Cancel"}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function MyBookingsPage() {
  return (
    <Suspense fallback={<div className="card text-slate-600">Loading...</div>}>
      <MyBookingsInner />
    </Suspense>
  );
}
