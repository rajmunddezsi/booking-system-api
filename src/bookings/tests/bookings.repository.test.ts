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

describe("InMemoryBookingRepository.findOccupiedRoomIds", () => {
  const requestedStart = new Date("2026-12-01T09:00:00Z");
  const requestedEnd = new Date("2026-12-01T10:00:00Z");

  it("should return an empty array when the repository is empty", () => {
    const repository = createRepository();

    expect(
      repository.findOccupiedRoomIds(requestedStart, requestedEnd),
    ).toEqual([]);
  });

  it.each([
    {
      description: "matches the requested interval exactly",
      startAt: "2026-12-01T09:00:00Z",
      endAt: "2026-12-01T10:00:00Z",
    },
    {
      description: "overlaps the start of the requested interval",
      startAt: "2026-12-01T08:30:00Z",
      endAt: "2026-12-01T09:30:00Z",
    },
    {
      description: "overlaps the end of the requested interval",
      startAt: "2026-12-01T09:30:00Z",
      endAt: "2026-12-01T10:30:00Z",
    },
    {
      description: "is contained in the requested interval",
      startAt: "2026-12-01T09:15:00Z",
      endAt: "2026-12-01T09:45:00Z",
    },
    {
      description: "contains the requested interval",
      startAt: "2026-12-01T08:00:00Z",
      endAt: "2026-12-01T11:00:00Z",
    },
  ])(
    "should return the room id when an active booking $description",
    ({ startAt, endAt }) => {
      const repository = createRepository([createBooking({ startAt, endAt })]);

      expect(
        repository.findOccupiedRoomIds(requestedStart, requestedEnd),
      ).toEqual(["room-101"]);
    },
  );

  it.each([
    {
      description: "ends exactly when the requested interval starts",
      startAt: "2026-12-01T08:00:00Z",
      endAt: "2026-12-01T09:00:00Z",
    },
    {
      description: "starts exactly when the requested interval ends",
      startAt: "2026-12-01T10:00:00Z",
      endAt: "2026-12-01T11:00:00Z",
    },
  ])("should ignore a booking that $description", ({ startAt, endAt }) => {
    const repository = createRepository([createBooking({ startAt, endAt })]);

    expect(
      repository.findOccupiedRoomIds(requestedStart, requestedEnd),
    ).toEqual([]);
  });

  it("should ignore an overlapping cancelled booking", () => {
    const repository = createRepository([
      createBooking({ status: "CANCELLED" }),
    ]);

    expect(
      repository.findOccupiedRoomIds(requestedStart, requestedEnd),
    ).toEqual([]);
  });

  it("should return only the ids of rooms with overlapping bookings", () => {
    const repository = createRepository([
      createBooking({ id: "booking-001", roomId: "room-101" }),
      createBooking({
        id: "booking-002",
        roomId: "room-102",
        startAt: "2026-12-01T12:00:00Z",
        endAt: "2026-12-01T13:00:00Z",
      }),
      createBooking({ id: "booking-003", roomId: "room-103" }),
    ]);

    const occupiedRoomIds = repository.findOccupiedRoomIds(
      requestedStart,
      requestedEnd,
    );

    expect(occupiedRoomIds).toHaveLength(2);
    expect(occupiedRoomIds).toEqual(
      expect.arrayContaining(["room-101", "room-103"]),
    );
  });

  it("should return a room id only once when it has multiple overlapping bookings", () => {
    const repository = createRepository([
      createBooking({
        id: "booking-001",
        startAt: "2026-12-01T09:00:00Z",
        endAt: "2026-12-01T09:30:00Z",
      }),
      createBooking({
        id: "booking-002",
        startAt: "2026-12-01T09:30:00Z",
        endAt: "2026-12-01T10:00:00Z",
      }),
    ]);

    expect(
      repository.findOccupiedRoomIds(requestedStart, requestedEnd),
    ).toEqual(["room-101"]);
  });
});
