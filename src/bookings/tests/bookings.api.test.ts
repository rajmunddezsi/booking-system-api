import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import app from "../../app.js";
import { bookings, type Booking } from "../bookings.store.js";

describe("Bookings API", () => {
  beforeEach(() => {
    bookings.length = 0;
  });

  it("should create a new Booking", async () => {
    const response = await request(app).post("/api/bookings").send({
      roomId: "room-101",
      startAt: "2026-12-15T10:00:00Z",
      endAt: "2026-12-15T11:00:00Z",
    });

    expect(response.status).toBe(201);
    expect(response.body.data.status).toBe("ACTIVE");
    expect(bookings).toHaveLength(1);
    expect(bookings[0]).toEqual(response.body.data);
  });

  it("should return 400 when roomId is missing", async () => {
    const response = await request(app).post("/api/bookings").send({
      startAt: "2026-12-15T10:00:00Z",
      endAt: "2026-12-15T11:00:00Z",
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
    expect(bookings).toHaveLength(0);
  });

  it("should cancel an active booking", async () => {
    const createdBookingResponse = await request(app)
      .post("/api/bookings")
      .send({
        roomId: "room-101",
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      });

    expect(createdBookingResponse.status).toBe(201);

    const bookingId = createdBookingResponse.body.data.id;
    const cancelledBookingResponse = await request(app).post(
      `/api/bookings/${bookingId}/cancel`,
    );

    expect(cancelledBookingResponse.status).toBe(200);
    expect(cancelledBookingResponse.body.data.status).toBe("CANCELLED");

    const existingBookingResponse = await request(app).get(
      `/api/bookings/${bookingId}`,
    );

    expect(existingBookingResponse.status).toBe(200);
    expect(existingBookingResponse.body.data.status).toBe("CANCELLED");
  });

  it("should return 409 when booking is already cancelled", async () => {
    const createdBookingResponse = await request(app)
      .post("/api/bookings")
      .send({
        roomId: "room-101",
        startAt: "2026-12-15T10:00:00Z",
        endAt: "2026-12-15T11:00:00Z",
      });

    expect(createdBookingResponse.status).toBe(201);

    const bookingId = createdBookingResponse.body.data.id;
    const cancelledBookingResponse = await request(app).post(
      `/api/bookings/${bookingId}/cancel`,
    );
    const cancelledBookingAgainResponse = await request(app).post(
      `/api/bookings/${bookingId}/cancel`,
    );

    expect(cancelledBookingResponse.status).toBe(200);
    expect(cancelledBookingResponse.body.data.status).toBe("CANCELLED");
    expect(cancelledBookingAgainResponse.status).toBe(409);
    expect(cancelledBookingAgainResponse.body.error.code).toBe(
      "BOOKING_ALREADY_CANCELLED",
    );

    const existingBookingResponse = await request(app).get(
      `/api/bookings/${bookingId}`,
    );

    expect(existingBookingResponse.status).toBe(200);
    expect(existingBookingResponse.body.data.status).toBe("CANCELLED");
  });

  it("should return 404 when booking does not exist", async () => {
    const cancelledBookingResponse = await request(app).post(
      `/api/bookings/unknown-booking/cancel`,
    );

    expect(cancelledBookingResponse.status).toBe(404);
    expect(cancelledBookingResponse.body.error.code).toBe("BOOKING_NOT_FOUND");
  });
});

describe("Bookings API conflict detection", () => {
  type BookingRequestBody = Pick<Booking, "roomId" | "startAt" | "endAt">;

  const baseBooking: BookingRequestBody = {
    roomId: "room-101",
    startAt: "2026-12-15T10:00:00Z",
    endAt: "2026-12-15T11:00:00Z",
  };

  function postBooking(body: BookingRequestBody) {
    return request(app).post("/api/bookings").send(body);
  }

  beforeEach(() => {
    bookings.length = 0;
  });

  it("should return 409 when booking overlaps an active booking in the same room", async () => {
    const firstResponse = await postBooking(baseBooking);

    expect(firstResponse.status).toBe(201);

    const conflictingResponse = await postBooking({
      roomId: "room-101",
      startAt: "2026-12-15T10:30:00Z",
      endAt: "2026-12-15T11:30:00Z",
    });

    expect(conflictingResponse.status).toBe(409);
    expect(conflictingResponse.body).toEqual({
      error: {
        code: "BOOKING_CONFLICT",
        message: "Room is already booked for the selected time interval",
      },
    });
    expect(bookings).toHaveLength(1);
    expect(bookings[0]).toEqual(firstResponse.body.data);

    const listResponse = await request(app).get("/api/bookings");

    expect(listResponse.status).toBe(200);
    expect(listResponse.body.data).toHaveLength(1);
  });

  it("should allow overlapping bookings in different rooms", async () => {
    const firstResponse = await postBooking(baseBooking);
    const secondResponse = await postBooking({
      roomId: "room-102",
      startAt: "2026-12-15T10:30:00Z",
      endAt: "2026-12-15T11:30:00Z",
    });

    expect(firstResponse.status).toBe(201);
    expect(secondResponse.status).toBe(201);
    expect(secondResponse.body.data).toEqual(
      expect.objectContaining({
        roomId: "room-102",
        startAt: "2026-12-15T10:30:00Z",
        endAt: "2026-12-15T11:30:00Z",
        status: "ACTIVE",
      }),
    );
    expect(bookings).toHaveLength(2);
    expect(bookings).toEqual([
      firstResponse.body.data,
      secondResponse.body.data,
    ]);
  });

  it.each([
    {
      description: "ends when the existing booking starts",
      startAt: "2026-12-15T09:00:00Z",
      endAt: "2026-12-15T10:00:00Z",
    },
    {
      description: "starts when the existing booking ends",
      startAt: "2026-12-15T11:00:00Z",
      endAt: "2026-12-15T12:00:00Z",
    },
  ])(
    "should allow an adjacent booking in the same room that $description",
    async ({ startAt, endAt }) => {
      const firstResponse = await postBooking(baseBooking);
      const adjacentResponse = await postBooking({
        roomId: "room-101",
        startAt,
        endAt,
      });

      expect(firstResponse.status).toBe(201);
      expect(adjacentResponse.status).toBe(201);
      expect(adjacentResponse.body.data).toEqual(
        expect.objectContaining({
          roomId: "room-101",
          startAt,
          endAt,
          status: "ACTIVE",
        }),
      );
      expect(bookings).toHaveLength(2);
    },
  );

  it("should allow rebooking the same room and interval after cancellation", async () => {
    const firstResponse = await postBooking(baseBooking);

    expect(firstResponse.status).toBe(201);

    const firstBookingId = firstResponse.body.data.id;
    const cancelResponse = await request(app).post(
      `/api/bookings/${firstBookingId}/cancel`,
    );

    expect(cancelResponse.status).toBe(200);
    expect(cancelResponse.body.data.status).toBe("CANCELLED");

    const rebookResponse = await postBooking(baseBooking);

    expect(rebookResponse.status).toBe(201);
    expect(rebookResponse.body.data).toEqual(
      expect.objectContaining({
        ...baseBooking,
        status: "ACTIVE",
      }),
    );
    expect(rebookResponse.body.data.id).not.toBe(firstBookingId);

    expect(bookings).toHaveLength(2);
    expect(bookings.find((b) => b.id === firstBookingId)?.status).toBe(
      "CANCELLED",
    );
    expect(
      bookings.find((b) => b.id === rebookResponse.body.data.id)?.status,
    ).toBe("ACTIVE");
  });
});
