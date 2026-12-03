import type { Booking, BookingStatus } from "./bookings.store.js";

export interface BookingRepository {
  findAll: () => Booking[];
  findById: (id: string) => Booking | undefined;
  insert: (booking: Booking) => Booking;
  updateStatus: (id: string, status: BookingStatus) => Booking | undefined;
}
