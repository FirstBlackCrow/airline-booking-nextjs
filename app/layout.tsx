import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dairy Flat Air",
  description: "Online booking system for a fictitious light-jet airline.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/85 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <Link href="/" className="text-xl font-black tracking-tight text-slate-900">
              Dairy Flat Air
            </Link>
            <div className="flex flex-wrap gap-4 text-sm font-semibold text-slate-700">
              <Link className="hover:text-blue-700" href="/search">Search Flights</Link>
              <Link className="hover:text-blue-700" href="/my-bookings">My Bookings</Link>
              <Link className="hover:text-blue-700" href="/api/schedules?date1=2026-06-01&date2=2026-06-30&orig=NZNE&dest=YSSY">API Demo</Link>
            </div>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-5 py-10">{children}</main>
      </body>
    </html>
  );
}
