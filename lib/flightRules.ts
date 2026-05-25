import type { AirportCode } from "./airports";

export type FlightRule = {
  flightNumber: string;
  origin: AirportCode;
  dest: AirportCode;
  weekdays: number[]; // Monday = 1, Tuesday = 2, ..., Sunday = 7
  depart: string; // HH:mm, local time at origin airport
  durationMinutes: number;
  aircraft: string;
  capacity: number;
  price: number;
};

export const FLIGHT_RULES: FlightRule[] = [
  // Sydney prestige service. Westbound NZ -> Sydney is longer than eastbound Sydney -> NZ.
  { flightNumber: "DF101", origin: "NZNE", dest: "YSSY", weekdays: [5], depart: "09:00", durationMinutes: 240, aircraft: "SyberJet SJ30i", capacity: 6, price: 1250 },
  { flightNumber: "DF102", origin: "YSSY", dest: "NZNE", weekdays: [7], depart: "14:00", durationMinutes: 210, aircraft: "SyberJet SJ30i", capacity: 6, price: 1250 },

  // Rotorua shuttle: twice every weekday.
  { flightNumber: "DF201", origin: "NZNE", dest: "NZRO", weekdays: [1, 2, 3, 4, 5], depart: "07:00", durationMinutes: 60, aircraft: "Cirrus SF50", capacity: 4, price: 220 },
  { flightNumber: "DF202", origin: "NZRO", dest: "NZNE", weekdays: [1, 2, 3, 4, 5], depart: "08:30", durationMinutes: 60, aircraft: "Cirrus SF50", capacity: 4, price: 220 },
  { flightNumber: "DF203", origin: "NZNE", dest: "NZRO", weekdays: [1, 2, 3, 4, 5], depart: "16:30", durationMinutes: 60, aircraft: "Cirrus SF50", capacity: 4, price: 240 },
  { flightNumber: "DF204", origin: "NZRO", dest: "NZNE", weekdays: [1, 2, 3, 4, 5], depart: "18:00", durationMinutes: 60, aircraft: "Cirrus SF50", capacity: 4, price: 240 },

  // Great Barrier / Claris.
  { flightNumber: "DF301", origin: "NZNE", dest: "NZGB", weekdays: [1, 3, 5], depart: "08:00", durationMinutes: 30, aircraft: "Cirrus SF50", capacity: 4, price: 180 },
  { flightNumber: "DF302", origin: "NZGB", dest: "NZNE", weekdays: [2, 4, 6], depart: "08:30", durationMinutes: 30, aircraft: "Cirrus SF50", capacity: 4, price: 180 },

  // Chatham Islands / Tuuta.
  { flightNumber: "DF401", origin: "NZNE", dest: "NZCI", weekdays: [2, 5], depart: "10:00", durationMinutes: 120, aircraft: "HondaJet Elite", capacity: 5, price: 650 },
  { flightNumber: "DF402", origin: "NZCI", dest: "NZNE", weekdays: [3, 6], depart: "10:45", durationMinutes: 120, aircraft: "HondaJet Elite", capacity: 5, price: 650 },

  // Lake Tekapo.
  { flightNumber: "DF501", origin: "NZNE", dest: "NZTL", weekdays: [1], depart: "09:00", durationMinutes: 90, aircraft: "HondaJet Elite", capacity: 5, price: 480 },
  { flightNumber: "DF502", origin: "NZTL", dest: "NZNE", weekdays: [2], depart: "10:00", durationMinutes: 90, aircraft: "HondaJet Elite", capacity: 5, price: 480 },
];
