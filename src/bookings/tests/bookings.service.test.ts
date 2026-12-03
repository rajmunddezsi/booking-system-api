import { describe, beforeEach, it, expect, vi, afterEach } from "vitest";
import { NotFoundError } from "../../errors/not-found-error.js";
import { BookingService } from "../bookings.service.js";
import { FakeBookingRepository } from "./fakes/fake-booking.repository.js";

import type { BookingRepository } from "../bookings.repository.interface.js";
import type { Mock } from "vitest";

let repository: BookingRepository;
let bookingService: BookingService;

afterEach(() => vi.restoreAllMocks());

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
    expect(repository.findById("booking-001")?.status).toBe("CANCELLED");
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

describe("createBooking interactions", () => {
  let roomExists: Mock<(id: string) => boolean>;

  beforeEach(() => {
    repository = new FakeBookingRepository([]);
    roomExists = vi.fn<(id: string) => boolean>().mockReturnValue(true);
    bookingService = new BookingService(repository, roomExists);
  });

  it("should call repository insert once when booking is valid", () => {
    const insertSpy = vi.spyOn(repository, "insert");
    const newBookingObject = {
      roomId: "room-101",
      startAt: "2026-12-01T09:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    };

    bookingService.createBooking(newBookingObject);

    expect(roomExists).toHaveBeenCalledWith("room-101");
    expect(roomExists).toHaveBeenCalledOnce();

    expect(insertSpy).toHaveBeenCalledOnce();
    expect(insertSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        ...newBookingObject,
        id: expect.any(String),
        status: "ACTIVE",
      }),
    );
  });

  it("should not call repository insert when booking interval is invalid", () => {
    const insertSpy = vi.spyOn(repository, "insert");
    const newBookingObject = {
      roomId: "room-101",
      startAt: "2026-12-01T11:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    };

    expect(() => bookingService.createBooking(newBookingObject)).toThrow(
      expect.objectContaining({
        statusCode: 400,
        code: "INVALID_BOOKING_INTERVAL",
      }),
    );

    expect(insertSpy).not.toHaveBeenCalled();
    expect(repository.findAll()).toHaveLength(0);
  });

  it("should propagate repository error when insert fails", () => {
    const insertSpy = vi.spyOn(repository, "insert");
    const newBookingObject = {
      roomId: "room-101",
      startAt: "2026-12-01T09:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    };

    insertSpy.mockImplementation(() => {
      throw new Error("Database unavailable");
    });

    expect(() => bookingService.createBooking(newBookingObject)).toThrow(
      "Database unavailable",
    );
    expect(insertSpy).toHaveBeenCalledOnce();
    expect(repository.findAll()).toHaveLength(0);
  });
});
