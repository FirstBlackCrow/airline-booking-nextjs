"use client";

import Link from "next/link";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { airportLabel } from "@/lib/airports";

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
  bookedCount: number;
  seatsLeft: number;
  price: number;
};

function FlightsInner() {
  const searchParams = useSearchParams();
  const orig = searchParams.get("orig") || "";
  const dest = searchParams.get("dest") || "";
  const date1 = searchParams.get("date1") || "";
  const date2 = searchParams.get("date2") || "";

  const [flights, setFlights] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = useMemo(() => new URLSearchParams({ orig, dest, date1, date2 }).toString(), [orig, dest, date1, date2]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await fetch(`/api/schedules?${query}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not load flights.");
        if (!ignore) setFlights(data);
      } catch (err) {
        if (!ignore) setError(err instanceof Error ? err.message : "Could not load flights.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => { ignore = true; };
  }, [query]);

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-3xl font-black text-slate-950">Flight Results</h1>
        <p className="mt-2 text-slate-600">
          {orig ? airportLabel(orig) : "Origin"} → {dest ? airportLabel(dest) : "Destination"}, {date1} to {date2}
        </p>
        <div className="mt-5"><Link className="btn-secondary" href="/search">New Search</Link></div>
      </section>

      {loading && <div className="card text-slate-600">Loading flights...</div>}

      {error && (
        <div className="rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
          <h2 className="text-xl font-bold">Search error</h2>
          <p className="mt-2">{error}</p>
        </div>
      )}

      {!loading && !error && flights.length === 0 && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-800">
          <h2 className="text-xl font-bold">No flights found</h2>
          <p className="mt-2">Please try another date range or route. Some routes operate only once or twice per week.</p>
        </div>
      )}

      {!loading && !error && flights.map((flight) => (
        <article key={flight._id} className="card">
          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <span className="pill">{flight.flightNumber}</span>
              <h2 className="mt-3 text-2xl font-bold">{flight.origin} → {flight.dest}</h2>
              <p className="mt-1 text-slate-600">{flight.aircraft}</p>
            </div>
            <div>
              <p className="font-bold">Depart</p>
              <p className="mt-1 text-slate-700">{flight.departureLocal}</p>
              <p className="mt-1 text-sm text-slate-500">{flight.originLabel}</p>
            </div>
            <div>
              <p className="font-bold">Arrive</p>
              <p className="mt-1 text-slate-700">{flight.arrivalLocal}</p>
              <p className="mt-1 text-sm text-slate-500">{flight.destLabel}</p>
            </div>
          </div>
          <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="text-3xl font-black text-emerald-700">NZ${flight.price.toFixed(0)}</span>
              <span className="ml-2 text-slate-600">· {flight.seatsLeft} seat(s) left of {flight.capacity}</span>
            </div>
            {flight.seatsLeft > 0 ? (
              <Link className="btn-primary" href={`/book/new?scheduleId=${flight._id}`}>Book</Link>
            ) : (
              <button className="btn-primary" disabled>Full</button>
            )}
          </div>
        </article>
      ))}
    </div>
  );
}

export default function FlightsPage() {
  return (
    <Suspense fallback={<div className="card text-slate-600">Loading...</div>}>
      <FlightsInner />
    </Suspense>
  );
}
