import type { ObjectId } from "mongodb";

export type ScheduleDocument = {
  _id?: ObjectId;
  flightNumber: string;
  origin: string;
  dest: string;
  departureDateTime: Date;
  arrivalDateTime: Date;
  aircraft: string;
  capacity: number;
  bookedCount: number;
  price: number;
};

export type BookingDocument = {
  _id?: ObjectId;
  bookingRef: string;
  scheduleId: ObjectId;
  passengerName: string;
  passengerEmail: string;
  createdAt: Date;
  status: "confirmed" | "cancelled";
};

export type PassengerDocument = {
  _id?: ObjectId;
  email: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
};
