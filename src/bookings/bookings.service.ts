import { randomUUID } from "node:crypto";
import { AppError } from "../errors/app-error.js";
import { NotFoundError } from "../errors/not-found-error.js";

import type { CreateBookingInput } from "./bookings.schema.js";
import type { Booking } from "./bookings.store.js";
import type { BookingRepository } from "./bookings.repository.interface.js";

export class BookingService {
  constructor(
    private readonly repository: BookingRepository,
    private readonly roomExists: (id: string) => boolean,
  ) {}

  listBookings(): Booking[] {
    return this.repository.findAll();
  }

  findBookingById(id: string): Booking | undefined {
    return this.repository.findById(id);
  }

  requireBookingById(id: string): Booking {
    const booking = this.findBookingById(id);

    if (!booking) {
      throw new NotFoundError("BOOKING_NOT_FOUND", "Booking not found");
    }

    return booking;
  }

  createBooking(input: CreateBookingInput): Booking {
    const { roomId, startAt, endAt } = input;
    
    const startDate = new Date(startAt);
    const endDate = new Date(endAt);
    const startTime = startDate.getTime();
    const endTime = endDate.getTime();

    if (!this.roomExists(roomId)) {
      throw new NotFoundError("ROOM_NOT_FOUND", "Room not found");
    }

    if (
      Number.isNaN(startTime) ||
      Number.isNaN(endTime) ||
      startTime >= endTime
    ) {
      throw new AppError(
        400,
        "INVALID_BOOKING_INTERVAL",
        "Invalid booking interval",
      );
    }

    const conflictingBooking = this.repository.findConflictingBooking(
      roomId,
      startDate,
      endDate,
    );

    if (conflictingBooking !== undefined) {
      throw new AppError(
        409,
        "BOOKING_CONFLICT",
        "Room is already booked for the selected time interval",
      );
    }

    const newBooking: Booking = {
      id: `booking-${randomUUID()}`,
      roomId,
      startAt,
      endAt,
      status: "ACTIVE",
    };

    return this.repository.insert(newBooking);
  }

  cancelBooking(id: string): Booking {
    const booking = this.requireBookingById(id);

    if (booking.status === "CANCELLED") {
      throw new AppError(
        409,
        "BOOKING_ALREADY_CANCELLED",
        "Booking already cancelled",
      );
    }

    const updatedBooking = this.repository.updateStatus(id, "CANCELLED");

    if (!updatedBooking) {
      throw new NotFoundError("BOOKING_NOT_FOUND", "Booking not found");
    }

    return updatedBooking;
  }
}
