import { describe, it, expect } from "vitest";
import { InMemoryBookingRepository } from "../bookings.in-memory.repository.js";

import type { Booking } from "../bookings.store.js";

function createBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "booking-001",
    roomId: "room-101",
    startAt: "2026-12-01T09:00:00Z",
    endAt: "2026-12-01T10:00:00Z",
    status: "ACTIVE",
    ...overrides,
  };
}

function createRepository(bookings: Booking[] = []): InMemoryBookingRepository {
  // Fresh array per test: the repository mutates the array it receives.
  return new InMemoryBookingRepository([...bookings]);
}

describe("InMemoryBookingRepository.findConflictingBooking", () => {
  it("should return undefined when the repository is empty", () => {
    const repository = createRepository();

    const conflict = repository.findConflictingBooking(
      "room-101",
      new Date("2026-12-01T09:00:00Z"),
      new Date("2026-12-01T10:00:00Z"),
    );

    expect(conflict).toBeUndefined();
  });

  it("should return an overlapping active booking in the same room", () => {
    const existing = createBooking();
    const repository = createRepository([existing]);

    const conflict = repository.findConflictingBooking(
      "room-101",
      new Date("2026-12-01T09:30:00Z"),
      new Date("2026-12-01T10:30:00Z"),
    );

    expect(conflict).toEqual(existing);
  });

  it("should ignore an overlapping booking in a different room", () => {
    const repository = createRepository([createBooking({ roomId: "room-102" })]);

    const conflict = repository.findConflictingBooking(
      "room-101",
      new Date("2026-12-01T09:30:00Z"),
      new Date("2026-12-01T10:30:00Z"),
    );

    expect(conflict).toBeUndefined();
  });

  it("should ignore an overlapping cancelled booking", () => {
    const repository = createRepository([
      createBooking({ status: "CANCELLED" }),
    ]);

    const conflict = repository.findConflictingBooking(
      "room-101",
      new Date("2026-12-01T09:30:00Z"),
      new Date("2026-12-01T10:30:00Z"),
    );

    expect(conflict).toBeUndefined();
  });

  it.each([
    {
      description: "ends exactly when the existing booking starts",
      startAt: "2026-12-01T08:00:00Z",
      endAt: "2026-12-01T09:00:00Z",
    },
    {
      description: "starts exactly when the existing booking ends",
      startAt: "2026-12-01T10:00:00Z",
      endAt: "2026-12-01T11:00:00Z",
    },
  ])(
    "should not treat adjacent intervals as conflicts when the new interval $description",
    ({ startAt, endAt }) => {
      const repository = createRepository([createBooking()]);

      const conflict = repository.findConflictingBooking(
        "room-101",
        new Date(startAt),
        new Date(endAt),
      );

      expect(conflict).toBeUndefined();
    },
  );

  it("should find a conflict when the first booking does not overlap but the second one does", () => {
    const nonOverlapping = createBooking({
      id: "booking-001",
      startAt: "2026-12-01T07:00:00Z",
      endAt: "2026-12-01T08:00:00Z",
    });
    const overlapping = createBooking({
      id: "booking-002",
      startAt: "2026-12-01T09:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    });
    const repository = createRepository([nonOverlapping, overlapping]);

    const conflict = repository.findConflictingBooking(
      "room-101",
      new Date("2026-12-01T09:30:00Z"),
      new Date("2026-12-01T10:30:00Z"),
    );

    expect(conflict?.id).toBe("booking-002");
  });
});
