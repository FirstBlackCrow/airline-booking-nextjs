import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm md:p-14">
        <span className="pill">Fictitious light-jet airline · Dairy Flat hub</span>
        <h1 className="mt-5 max-w-4xl text-4xl font-black leading-tight tracking-tight text-slate-950 md:text-6xl">
          Book specialised point-to-point flights from Dairy Flat.
        </h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-slate-600">
          Search real scheduled flights, reserve a seat, receive an invoice-style confirmation,
          view bookings by email, and cancel a booking using your booking reference.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link className="btn-primary" href="/search">Search Flights</Link>
          <Link className="btn-secondary" href="/my-bookings">My Bookings</Link>
        </div>
      </section>

      <section className="grid gap-5 md:grid-cols-3">
        <div className="card">
          <h2 className="text-xl font-bold">Routes</h2>
          <p className="mt-2 text-slate-600">Sydney, Rotorua, Claris, Tuuta and Lake Tekapo.</p>
        </div>
        <div className="card">
          <h2 className="text-xl font-bold">Seat control</h2>
          <p className="mt-2 text-slate-600">Capacity is checked before confirmation; full flights cannot be booked.</p>
        </div>
        <div className="card">
          <h2 className="text-xl font-bold">No login needed</h2>
          <p className="mt-2 text-slate-600">Use email plus booking reference for lookup and cancellation.</p>
        </div>
      </section>
    </div>
  );
}
