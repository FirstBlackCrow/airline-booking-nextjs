"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { AIRPORT_LIST } from "@/lib/airports";

export default function SearchPage() {
  const router = useRouter();
  const [orig, setOrig] = useState("NZNE");
  const [dest, setDest] = useState("YSSY");
  const [date1, setDate1] = useState("2026-06-01");
  const [date2, setDate2] = useState("2026-07-12");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (orig === dest) {
      setError("Origin and destination must be different.");
      return;
    }
    if (date1 > date2) {
      setError("Start date cannot be later than end date.");
      return;
    }

    setLoading(true);
    const params = new URLSearchParams({ orig, dest, date1, date2 });
    router.push(`/flights?${params.toString()}`);
  }

  return (
    <div className="space-y-6">
      <section className="card">
        <h1 className="text-3xl font-black text-slate-950">Search Flights</h1>
        <p className="mt-2 text-slate-600">Tip: the seed data covers 2026-06-01 to 2026-07-12.</p>

        {error && <div className="mt-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="label">Origin</label>
              <select className="input" value={orig} onChange={(e) => setOrig(e.target.value)} required>
                {AIRPORT_LIST.map((airport) => (
                  <option key={airport.code} value={airport.code}>{airport.code} · {airport.city} ({airport.name})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Destination</label>
              <select className="input" value={dest} onChange={(e) => setDest(e.target.value)} required>
                {AIRPORT_LIST.map((airport) => (
                  <option key={airport.code} value={airport.code}>{airport.code} · {airport.city} ({airport.name})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Start date</label>
              <input className="input" type="date" value={date1} onChange={(e) => setDate1(e.target.value)} required />
            </div>
            <div>
              <label className="label">End date</label>
              <input className="input" type="date" value={date2} onChange={(e) => setDate2(e.target.value)} required />
            </div>
          </div>
          <button className="btn-primary" type="submit" disabled={loading}>{loading ? "Searching..." : "Search"}</button>
        </form>
      </section>

      <section className="card">
        <h2 className="text-xl font-bold">Recommended searches</h2>
        <p className="mt-2 text-slate-600">Use these examples to quickly verify the low-frequency routes.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn-secondary" onClick={() => router.push("/flights?orig=NZNE&dest=YSSY&date1=2026-06-01&date2=2026-07-12")}>Dairy Flat → Sydney</button>
          <button className="btn-secondary" onClick={() => router.push("/flights?orig=NZNE&dest=NZCI&date1=2026-06-01&date2=2026-07-12")}>Dairy Flat → Tuuta</button>
          <button className="btn-secondary" onClick={() => router.push("/flights?orig=NZNE&dest=NZRO&date1=2026-06-01&date2=2026-06-05")}>Dairy Flat → Rotorua</button>
        </div>
      </section>
    </div>
  );
}
