import { describe, beforeEach, it, expect } from "vitest";
import { NotFoundError } from "../../errors/not-found-error.js";
import { BookingService } from "../bookings.service.js";
import { FakeBookingRepository } from "./fakes/fake-booking.repository.js";

import type { BookingRepository } from "../bookings.repository.interface.js";

let repository: BookingRepository;
let bookingService: BookingService;

describe("createBooking", () => {
  beforeEach(() => {
    repository = new FakeBookingRepository([]);

    bookingService = new BookingService(
      repository,
      (id: string) => id === "room-101",
    );
  });

  it("should reject an invalid booking interval", () => {
    const input = {
      roomId: "room-101",
      startAt: "2026-12-01T12:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    };

    expect(() => bookingService.createBooking(input)).toThrowError(
      "Invalid booking interval",
    );
    expect(repository.findAll()).toHaveLength(0);
  });

  it("should create a booking with valid input", () => {
    const input = {
      roomId: "room-101",
      startAt: "2026-12-01T09:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    };

    const newBooking = bookingService.createBooking(input);

    expect(newBooking.roomId).toBe("room-101");
    expect(newBooking.status).toBe("ACTIVE");
    expect(repository.findAll()).toHaveLength(1);
    expect(repository.findById(newBooking.id)).toEqual(newBooking);
  });

  it("should reject a booking for a non-existing room", () => {
    const input = {
      roomId: "non-exists",
      startAt: "2026-12-01T09:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    };

    expect(() => bookingService.createBooking(input)).toThrowError(
      NotFoundError,
    );
    expect(repository.findAll()).toHaveLength(0);
  });
});

describe("cancelBooking", () => {
  beforeEach(() => {
    repository = new FakeBookingRepository([
      {
        id: "booking-001",
        roomId: "room-101",
        startAt: "2026-12-01T09:00:00Z",
        endAt: "2026-12-01T10:00:00Z",
        status: "ACTIVE",
      },
      {
        id: "booking-002",
        roomId: "room-102",
        startAt: "2026-12-01T09:00:00Z",
        endAt: "2026-12-01T10:00:00Z",
        status: "CANCELLED",
      },
    ]);

    bookingService = new BookingService(
      repository,
      (id: string) => id === "room-101",
    );
  });

  it("should cancel an active booking", () => {
    const cancelledBooking = bookingService.cancelBooking("booking-001");

    expect(cancelledBooking.status).toBe("CANCELLED");
    expect(repository.findAll()).toHaveLength(2);
    expect(repository.findById(cancelledBooking.id)?.id).toBe("booking-001");
  });

  it("should reject an already cancelled booking", () => {
    expect(() => bookingService.cancelBooking("booking-002")).toThrow(
      expect.objectContaining({
        statusCode: 409,
        code: "BOOKING_ALREADY_CANCELLED",
      }),
    );
    expect(repository.findAll()).toHaveLength(2);
    expect(repository.findById("booking-002")?.status).toBe("CANCELLED");
  });

  it("should reject cancellation of a non-existing booking", () => {
    expect(() =>
      bookingService.cancelBooking("unknown-booking-id"),
    ).toThrowError(NotFoundError);
    expect(repository.findAll()).toHaveLength(2);
  });
});
