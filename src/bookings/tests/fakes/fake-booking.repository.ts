import type { BookingRepository } from "../../bookings.repository.interface.js";
import type { Booking, BookingStatus } from "../../bookings.store.js";
import { overlaps } from "../../bookings.time.js";

export class FakeBookingRepository implements BookingRepository {
  private readonly bookings: Booking[];

  constructor(initialBookings: Booking[] = []) {
    this.bookings = initialBookings.map((booking) => ({ ...booking }));
  }

  findAll(): Booking[] {
    return this.bookings;
  }

  findById(id: string): Booking | undefined {
    return this.bookings.find((booking) => booking.id === id);
  }

  insert(booking: Booking): Booking {
    this.bookings.push(booking);

    return booking;
  }

  updateStatus(id: string, status: BookingStatus): Booking | undefined {
    const booking = this.findById(id);

    if (!booking) {
      return undefined;
    }

    booking.status = status;

    return booking;
  }

  findConflictingBooking(
    roomId: string,
    startDate: Date,
    endDate: Date,
  ): Booking | undefined {
    const startB = startDate.getTime();
    const endB = endDate.getTime();

    return this.bookings.find((booking) => {
      if (booking.roomId !== roomId || booking.status !== "ACTIVE") {
        return false;
      }

      const startA = new Date(booking.startAt).getTime();
      const endA = new Date(booking.endAt).getTime();

      return overlaps(
        { start: startA, end: endA },
        { start: startB, end: endB },
      );
    });
  }
}
