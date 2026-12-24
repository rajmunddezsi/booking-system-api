import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app.js";
import { bookings, type Booking } from "../../bookings/bookings.store.js";
import { rooms, type Room } from "../rooms.store.js";

const seedRooms: Room[] = structuredClone(rooms);

const requestedInterval = {
  startAt: "2026-12-15T10:00:00Z",
  endAt: "2026-12-15T11:00:00Z",
};

function createBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    id: "booking-001",
    roomId: "room-101",
    ...requestedInterval,
    status: "ACTIVE",
    ...overrides,
  };
}

function getAvailability(query: Record<string, string>) {
  return request(app).get("/api/rooms/availability").query(query);
}

describe("Rooms Availability API", () => {
  beforeEach(() => {
    rooms.splice(0, rooms.length, ...structuredClone(seedRooms));
    bookings.length = 0;
  });

  describe("GET /api/rooms/availability", () => {
    it("should return all rooms when there are no bookings", async () => {
      const response = await getAvailability(requestedInterval);

      expect(response.status).toBe(200);
      expect(response.body).toEqual({ data: seedRooms });
    });

    it("should exclude rooms with an overlapping active booking", async () => {
      bookings.push(
        createBooking({
          startAt: "2026-12-15T10:30:00Z",
          endAt: "2026-12-15T11:30:00Z",
        }),
      );

      const response = await getAvailability(requestedInterval);

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual(
        seedRooms.filter((room) => room.id !== "room-101"),
      );
    });

    it("should return an empty array when every room is occupied", async () => {
      bookings.push(
        ...seedRooms.map((room) =>
          createBooking({ id: `booking-${room.id}`, roomId: room.id }),
        ),
      );

      const response = await getAvailability(requestedInterval);

      expect(response.status).toBe(200);
      expect(response.body.data).toEqual([]);
    });

    it.each([
      {
        description: "ends when the requested interval starts",
        startAt: "2026-12-15T09:00:00Z",
        endAt: "2026-12-15T10:00:00Z",
      },
      {
        description: "starts when the requested interval ends",
        startAt: "2026-12-15T11:00:00Z",
        endAt: "2026-12-15T12:00:00Z",
      },
    ])(
      "should include a room with an adjacent booking that $description",
      async ({ startAt, endAt }) => {
        bookings.push(createBooking({ startAt, endAt }));

        const response = await getAvailability(requestedInterval);

        expect(response.status).toBe(200);
        expect(response.body.data).toEqual(seedRooms);
      },
    );

    it("should make a room available again after its booking is cancelled", async () => {
      const createdBookingResponse = await request(app)
        .post("/api/bookings")
        .send({ roomId: "room-101", ...requestedInterval });

      expect(createdBookingResponse.status).toBe(201);

      const occupiedResponse = await getAvailability(requestedInterval);

      expect(occupiedResponse.status).toBe(200);
      expect(occupiedResponse.body.data).toEqual(
        seedRooms.filter((room) => room.id !== "room-101"),
      );

      const cancelledBookingResponse = await request(app).post(
        `/api/bookings/${createdBookingResponse.body.data.id}/cancel`,
      );

      expect(cancelledBookingResponse.status).toBe(200);

      const availableResponse = await getAvailability(requestedInterval);

      expect(availableResponse.status).toBe(200);
      expect(availableResponse.body.data).toEqual(seedRooms);
    });

    it.each([
      {
        description: "startAt is missing",
        query: { endAt: requestedInterval.endAt },
      },
      {
        description: "endAt is missing",
        query: { startAt: requestedInterval.startAt },
      },
      {
        description: "startAt is not a valid datetime",
        query: { ...requestedInterval, startAt: "not-a-date" },
      },
      {
        description: "endAt is a date without time",
        query: { ...requestedInterval, endAt: "2026-12-15" },
      },
      {
        description: "an unknown query parameter is sent",
        query: { ...requestedInterval, capacity: "4" },
      },
    ])("should return 400 when $description", async ({ query }) => {
      const response = await getAvailability(query);

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: "VALIDATION_ERROR",
          message: "Invalid availability query",
        },
      });
    });

    it.each([
      {
        description: "startAt is equal to endAt",
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T10:00:00Z",
      },
      {
        description: "startAt is after endAt",
        startAt: "2026-12-15T12:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      },
    ])("should return 400 when $description", async ({ startAt, endAt }) => {
      const response = await getAvailability({ startAt, endAt });

      expect(response.status).toBe(400);
      expect(response.body).toEqual({
        error: {
          code: "INVALID_AVAILABILITY_INTERVAL",
          message: "Invalid availability interval",
        },
      });
    });
  });
});
